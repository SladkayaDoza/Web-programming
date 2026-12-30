import { API_BASE_URL } from './config.js';
import { items } from './data.js';
import { createHttpService } from './http-service.js';
import { createMockService } from './mock-service.js';
import { reviews } from './reviews-data.js';
export function createService(source, mockOptions) {
    switch (source) {
        case 'api':
            return createHttpService(API_BASE_URL);
        case 'mock':
            return createMockService(items, reviews, mockOptions);
    }
}
//# sourceMappingURL=create-service.js.map