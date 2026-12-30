import { PaginationDto } from '../../dto/pagination.dto';
import { PageMetaDto } from '../../dto/page-meta.dto';

export function toPage<T>(
    content: T[],
    totalElements: number,
    pagination: PaginationDto,
): PageMetaDto & { content: T[] } {

    const { page, size, sortBy, sortDirection } = pagination;

    return {
        content,
        page,
        size,
        totalElements,
        totalPages: Math.ceil(totalElements / size),
        sortBy,
        sortDirection,
    };
}
