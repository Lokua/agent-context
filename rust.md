# Rust

Document public APIs thoroughly with rustdoc.

Group imports in this order, separated by blank lines.

1. Standard library
2. External crates
3. Internal modules

After imports, order the module from its public API down to implementation
details.

1. Constants and statics
2. Public type aliases
3. Main public structs and their implementations
4. Public functions
5. Private helpers and other implementation details
