import { AuthorDto, PageDto, RefDto } from 'src/common/dto/result.dto';

/** What a list shows of a post. */
export class BlogSummaryDto {
    id: number;
    title: string;
    slug: string;

    /** The first words of the post, without HTML. */
    excerpt: string;
    author: AuthorDto;
    tag: RefDto;
    category: RefDto;

    /** Empty when the post has no cover. */
    thumbnailUrl: string;

    /**
     * `Date.toString()` output, not ISO 8601.
     * @example 'Thu Dec 24 2026 10:40:52 GMT+0700 (Indochina Time)'
     */
    createdAt: string;
}

export class BlogDto extends BlogSummaryDto {
    /** HTML. */
    content: string;
}

export class BlogListDto extends PageDto {
    items: BlogSummaryDto[];
}

/** A category that has posts. */
export class CategoryCountDto {
    id: number;
    name: string;
    description: string | null;
    count: number;

    /** @example '#6366F1' */
    color: string;
}
