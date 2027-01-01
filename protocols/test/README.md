# test

The context of a package's tests: bags of tests run by request, a report their answer.

## Links

- [run](run/): The tests a path selects run, a bag or a test, its report the answer.
- [run-bag](run-bag/): Every bag of a name run, across the package's test folders, its report the answer.
- [run-changed](run-changed/): The tests that a package's changed files call for run, its report the answer.

## Concepts

- **A test**: a record, `<test>.json`, naming the handler that runs it and its input.
- **A bag**: a folder of tests, atomic, or of bags by name, composite, its page its glossary.
- **A family**: a package's test folder, `test/<family>/`, its own and each base's.
- **A report**: a run's outcome, a unit a test, written as the run's name says.
