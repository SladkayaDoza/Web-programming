import { items } from './data.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { reviews } from './reviews-data.js';
export function createService(search) {
    return createMockService(items, reviews, readMockOptions(search));
}
//# sourceMappingURL=create-service.js.map