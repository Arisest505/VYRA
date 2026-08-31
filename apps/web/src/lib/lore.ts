export interface LoreChapterSummary {
  id: string;
  code: string;
  title: string;
  content?: string;
  coverUrl: string | null;
  order: number;
  publishedAt: string | null;
}

export interface LoreChapterDetail {
  id: string;
  code: string;
  title: string;
  content: string;
  coverUrl: string | null;
  order: number;
  publishedAt: string | null;
  media: {
    id: string;
    type: string;
    url: string;
    caption: string | null;
    order: number;
  }[];
}
