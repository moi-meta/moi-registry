;; Run from the pinned SDK checkout. Use the same parsers and digest
;; checks as moi add, without compiling or importing any archive source.
(import (chezscheme) (only (moi test) expect test) (prefix (moi json) json:)
        (prefix (moi private capabilities) capabilities:))
(define caller (current-directory))
(include "tools/cli/base.ss")
(include "tools/cli/clean.ss")
(include "tools/cli/modules.ss")

(define repo (parent (parent (absolute (car (command-line))))))
(define index-path "docs/registry-v1.json")
(define (read-index file)
  (set! location file)
  (registry))
(define entries (read-index (path repo index-path)))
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
           (ensure (and (not (version<? (ref bounds "min") (ref support "min")))
                        (not (version<? (ref support "before") (ref bounds "before")))
                        (for-all (lambda (target) (member target (array child "targets")))
                                 (array entry "targets")))
                   "Incompatible dependency ~a for ~a" (coordinate child) id)
           (check-dependencies! child (cons id ancestors) versions)))
       (json:members (ref entry "requires")))]))

(let ([base (env "BASE")])
  (when (and base (not (equal? base (make-string 40 #\0))))
    (ensure (hex? base 40) "Invalid previous commit")
    (scratch (under root "build/scratch")
      (lambda (d)
        (let ([previous (path d "previous.json")])
          (save previous (capture "git" "-C" repo "show" (cat base ":" index-path)))
          (for-each
            (lambda (old)
              (let* ([id (coordinate old)] [current (release id)])
                (ensure (and (equal? (ref old "source") (ref current "source"))
                             (equal? (ref old "sha256") (ref current "sha256")))
                        "Release pin changed for ~a" id)))
            (filter (lambda (item)
              ;; Removal is restricted to this reviewed transition. No published ZIP is edited.
              (not (and (equal? base "3ba89ef4e50ec6ceeeb5346d89d420f137ab44fc")
                        (not (exists (lambda (e) (equal? (coordinate e) (coordinate item))) entries))
                        (member (coordinate item)
                          '("moi-spectrum@2.0.0" "moi-spectrum@2.1.0" "moi-spectrum@2.1.1"
                            "moi-swatches@3.0.0" "moi-swatches@3.1.0"
                            "moi-swatches@4.0.0" "moi-swatches@4.0.1")))))
              (array (read-json previous) "packages"))))))))

(for-each
  (lambda (entry)
    (let ([id (coordinate entry)] [source (ref entry "source")])
      (test (cat "Registry " id)
        (expect (starts? source "https://"))
        (check-dependencies! entry '() (make-hashtable string-hash string=?))
        (let* ([pin (apply obj (map (lambda (key) (cons key (ref entry key))) '("version" "source" "sha256")))]
               [spec (check-package (package-entries repo pin) #f)])
          (expect (coordinate spec) => id)
          (when (ref spec "native") (expect (ref (ref spec "native") "abi") => 2))
          (match-registry! entry spec)))))
  entries)
