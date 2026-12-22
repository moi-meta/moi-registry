;; Run from the pinned SDK checkout. Use the same parsers and digest
;; checks as moi add, without compiling or importing any archive source.
(import (chezscheme) (only (moi test) expect test) (prefix (moi json) json:)
        (prefix (moi private capabilities) capabilities:))
(define caller (current-directory))
(include "tools/cli/base.ss")
(include "tools/cli/clean.ss")
(include "tools/cli/modules.ss")

(define repo (parent (parent (absolute (car (command-line))))))
;; Older SDKs reject a prerelease minimum combined with named candidates
;; before selecting a package. Exercise their original URL without rewriting it.
(define previous-index "docs/registry-v2.json")
(define modern? (not (version<? (sdk-version root) "2.0.0-beta.1")))
(define index-path (if modern? "docs/registry-sdk2.json" previous-index))
(define (read-index file)
  (set! location file)
  (registry))
(define entries (read-index (path repo index-path)))
;; Historical native releases can predate the current SDK. Every coordinate
;; must be covered by at least one pinned job in check.yml.
(define tested-sdks '("0.85.0" "1.0.1" "1.1.0" "2.0.0-beta.1"))
(when (env "EXPECTED_SDK")
  (ensure (equal? (sdk-version root) (env "EXPECTED_SDK")) "Unexpected SDK checkout"))
(define (coordinate entry)
  (cat (ref entry "name") "@" (ref entry "version")))
(define (release id)
  (or (find (lambda (item) (equal? id (coordinate item))) entries)
      (fail "Missing release ~a" id)))

(define (check-dependencies! entry ancestors versions)
  (define id (coordinate entry))
  (define name (ref entry "name"))
  (ensure (and (< (length ancestors) 64) (not (member id ancestors)))
          "Cycle or excessive depth at ~a" id)
  (cond
    [(hashtable-ref versions name #f) =>
     (lambda (selected) (ensure (equal? selected id) "Version conflict at ~a and ~a" selected id))]
    [else
     (hashtable-set! versions name id)
     (for-each
       (lambda (requirement)
         (let* ([child (release (cat (car requirement) "@" (cdr requirement)))]
                [bounds (ref entry "sdk")] [support (ref child "sdk")])
           (ensure (and (range-subset? bounds support)
                        (for-all (lambda (target) (member target (array child "targets")))
                                 (array entry "targets")))
                   "Incompatible dependency ~a for ~a" (coordinate child) id)
           (check-dependencies! child (cons id ancestors) versions)))
       (json:members (ref entry "requires")))]))

(when modern?
  (for-each (lambda (old)
    (ensure (equal? (json:stringify old) (json:stringify (release (coordinate old))))
            "SDK 2 index must retain ~a unchanged" (coordinate old)))
    (array (read-json (path repo previous-index)) "packages")))

(let ([base (env "BASE")])
  (when (and base (not (equal? base (make-string 40 #\0))))
    (ensure (hex? base 40) "Invalid previous commit")
    (scratch (under root "build/scratch")
      (lambda (d)
        (let ([previous (path d "previous.json")])
          (save previous (capture "git" "-C" repo "show" (cat base ":"
            (cond [(equal? base "2abb36a0e5c52214764a72dd8bc233b198301d6a") "docs/registry-v1.json"]
                  [(equal? base "1cc5195b185fadd90d74313abf79d3ffb6cc572a") previous-index]
                  [else index-path]))))
          (for-each
            (lambda (old)
              (let* ([id (coordinate old)] [current (release id)])
                (ensure (equal? (json:stringify old) (json:stringify current))
                        "Release pin changed for ~a" id)))
            (array (read-json previous) "packages")))))))

(for-each
  (lambda (entry)
    (let ([id (coordinate entry)] [source (ref entry "source")] [range (ref entry "sdk")])
      (ensure (exists (lambda (version) (in-sdk-range? range version)) tested-sdks)
              "No validation SDK covers ~a" id)
      (when (compatible? range)
        (test (cat "Registry " id)
          (expect (starts? source "https://"))
          (check-dependencies! entry '() (make-hashtable string-hash string=?))
          (let* ([pin (apply obj (map (lambda (key) (cons key (ref entry key))) '("version" "source" "sha256")))]
                 [spec (check-package (package-entries repo pin) #f)])
            (expect (coordinate spec) => id)
            (when (ref spec "native") (expect (ref (ref spec "native") "abi") => 2))
            (match-registry! entry spec))))))
  entries)
