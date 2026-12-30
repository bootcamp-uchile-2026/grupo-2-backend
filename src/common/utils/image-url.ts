export function imageUrl(fileId: string, isPrivate?: boolean): string;
export function imageUrl(fileId: string | null, isPrivate?: boolean): string | null;
export function imageUrl(fileId: string | null, isPrivate = false): string | null {
    return fileId ? `/files/${fileId}/${isPrivate ? 'private' : 'content'}` : null;
}
