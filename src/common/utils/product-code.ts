export function productCode(productId: number): string {
    return `PRD-${String(productId).padStart(6, '0')}`;
}
