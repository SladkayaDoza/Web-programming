import { items } from './data.js';
import { createMockService } from './mock-service.js';
import { reviews } from './reviews-data.js';
export function createService() {
    return createMockService(items, reviews);
}
//# sourceMappingURL=create-service.js.map