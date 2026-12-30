export class ServiceError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = 'ServiceError';
    }
}
export class NotFoundError extends ServiceError {
    id;
    constructor(id) {
        super(`Позицію "${id}" не знайдено`);
        this.name = 'NotFoundError';
        this.id = id;
    }
}
export class HttpError extends ServiceError {
    status;
    constructor(status, path) {
        super(`Сервер відповів ${status} на запит ${path}`);
        this.name = 'HttpError';
        this.status = status;
    }
}
export class NetworkError extends ServiceError {
    constructor(options) {
        super('Немає відповіді від сервера', options);
        this.name = 'NetworkError';
    }
}
export class ParseError extends ServiceError {
    constructor(options) {
        super('Відповідь сервера має неправильний формат', options);
        this.name = 'ParseError';
    }
}
export function isTimeoutError(error) {
    return error instanceof DOMException && error.name === 'TimeoutError';
}
export function isAbortError(error) {
    return isTimeoutError(error) || (error instanceof DOMException && error.name === 'AbortError');
}
//# sourceMappingURL=errors.js.map