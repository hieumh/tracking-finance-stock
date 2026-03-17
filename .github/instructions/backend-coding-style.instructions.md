---
applyTo: "**/*.go"
---

# Backend Coding Style

This document outlines the coding style and conventions for the backend codebase, which uses Go (Golang) with the Chi Router framework.

## General Guidelines

- **Language**: Go (Golang) is the primary language for the backend.
- **Framework**: Chi Router for HTTP routing.
- **File Naming**: Use snake_case for file names (e.g., `my_handler.go`).
- **Indentation**: Use tabs for indentation, as per Go's standard.
- **Line Length**: Limit lines to 80 characters for better readability.
- **Comments**: Use comments to explain complex logic or important decisions. Use Go's standard comment conventions.
- **Imports**: Group imports logically:
  - Standard library imports first
  - Third-party libraries next
  - Internal packages last
- **Create/Update data CQRS** must use commands and queries:
  - Use `command.NewCreateSetWordCommand` for creating data
  - Use `command.NewUpdateSetWordCommand` for updating data
  - must return the full data object after creation or update
- **Exported Functions**: Use CamelCase for exported functions and types. Unexported functions should use camelCase.
- **Error Handling**: Always handle errors. Use `if err != nil` to check for errors and return them appropriately.
- **Logging**:
  - Use the `log/slog` package for structured logging. Avoid using `fmt.Println` for logging purposes.
  - Use structured logging where possible.
  - Log errors with context to help with debugging.
  - Log in controllers, handlers, not in business logic.
- **Configuration**: Use environment variables for configuration. Use a package like `viper` for managing configuration settings.
- **Testing**: Write unit tests for all exported functions. Use the `testing` package for writing tests. Place tests in the same package as the code being tested, using `_test.go` suffix.
- **Dependencies**: Use Go modules for dependency management. Keep dependencies up to date.
- **Naming Conventions**:
  - Use `I` prefix for interfaces (e.g., `IUserService`).
  - Use `T` prefix for types (e.g., `TUser`).
  - Use plural names for collections (e.g., `users`, `products`).
  - Use singular names for single items (e.g., `user`, `product`).
  - Use `E` prefix for enums (e.g., `EUserRole`, `EProductStatus`).
