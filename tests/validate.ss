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
;; Current first, followed by every resolver in the background compatibility run.
(define sdk-pins (vector->list (read-json (path repo "tests/sdks.json"))))
(define tested-sdks (map (lambda (item) (ref item "version")) sdk-pins))
(when (env "EXPECTED_SDK")
  (ensure (equal? (sdk-version root) (env "EXPECTED_SDK")) "Unexpected SDK checkout"))

;; Only the current lane needs network metadata. A source checkout can claim
;; the right VERSION even when users cannot install the required SDK.
(define (published-sdk? version releases tags revision)
  (let* ([tag (cat "v" version)]
         [row (assoc tag releases)]
         [peeled (assoc (cat "refs/tags/" tag "^{}") tags)])
    (and row peeled
         (or (not revision) (equal? revision (cdr peeled)))
         (equal? (cadr row) (if (prerelease version) "true" "false"))
         (for-all (lambda (name) (member name (cddr row)))
                  '("moi-source.zip" "moi-sdk-windows-x64.zip" "SHA256SUMS.txt" "SHA256SUMS.txt.asc"))
         #t)))

(define (check-public-sdks dir)
  (define (rows name)
    (map (lambda (s) (split s "\t")) (lines (path dir name))))
  (define releases (rows "sdk-releases.tsv"))
  (define tags (map (lambda (row) (cons (cadr row) (car row))) (rows "sdk-tags.tsv")))
  (test "An unpublished or incomplete SDK cannot support a registry entry"
    (let ([files '(("v2.23.0" "false" "moi-source.zip" "moi-sdk-windows-x64.zip" "SHA256SUMS.txt" "SHA256SUMS.txt.asc"))]
          [refs '(("refs/tags/v2.23.0^{}" . "release"))])
      (expect (published-sdk? "2.23.0" files refs "release") => #t)
      (expect (published-sdk? "2.23.0" '() refs "release") => #f)
      (expect (published-sdk? "2.23.0" files '() #f) => #f)
      (expect (published-sdk? "2.23.0" files refs "branch") => #f)
      (expect (published-sdk? "2.23.0" '(("v2.23.0" "false" "moi-source.zip")) refs #f) => #f)))
  (for-each
    (lambda (pin)
      (let ([version (ref pin "version")])
        (ensure (published-sdk? version releases tags (ref pin "revision"))
                "SDK ~a must point to the public release commit with installer downloads" version)))
    sdk-pins)
  (for-each
    (lambda (version)
      (ensure (published-sdk? version releases tags #f)
              "Publish SDK ~a and its installer downloads before registering packages that require it" version))
    (unique (map (lambda (entry) (ref (ref entry "sdk") "min")) entries))))

(when (env "SDK_RELEASE_DIR") (check-public-sdks (env "SDK_RELEASE_DIR")))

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
          (save previous (capture "git" "-C" repo "show" (cat base ":" index-path)))
          (let ([prior (array (read-json previous) "packages")])
            ;; A new historical-only submission must also pass its own resolver
            ;; before review. Existing pins remain covered by the immutable diff.
            (when (and (env "REVIEW_OUTPUT")
                       (exists (lambda (entry)
                                 (and (not (compatible? (ref entry "sdk")))
                                      (not (exists (lambda (old)
                                                     (equal? (coordinate old) (coordinate entry)))
                                                   prior))))
                               entries))
              (call-with-output-file (env "REVIEW_OUTPUT")
                (lambda (port) (display "history=true\n" port)) 'append))
            (for-each
              (lambda (old)
                (let* ([id (coordinate old)] [current (release id)])
                  (ensure (equal? (json:stringify old) (json:stringify current))
                          "Release pin changed for ~a" id)))
              prior)))))))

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
