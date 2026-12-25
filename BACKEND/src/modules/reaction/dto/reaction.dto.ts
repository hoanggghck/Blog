export class ReactionDto {
    blogId: number;
    userId: number;
    reacted: boolean;
}

export class RecommendedBlogDto {
    id: number;
    title: string;
    slug: string;
    tagId: number;
}
