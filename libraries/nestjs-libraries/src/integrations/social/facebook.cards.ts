import type { FacebookDto } from '@gitroom/nestjs-libraries/dtos/posts/providers-settings/facebook.dto';

type Media = { path: string };

/** Why a post's cards can't be published, or null when they can (or it has none). */
export function facebookCardsError(
  settings: Pick<FacebookDto, 'cards' | 'post_type'> | undefined,
  media: Media[] | undefined
): string | null {
  const cards = settings?.cards;
  if (!cards?.length) return null;
  if (settings?.post_type === 'story')
    return 'A story cannot have clickable cards';
  if ((media?.length || 0) !== cards.length) {
    return `Clickable cards need one picture each: ${cards.length} cards, ${
      media?.length || 0
    } pictures`;
  }
  if (media!.some((m) => /\.mp4($|\?)/i.test(m.path)))
    return 'Clickable cards need pictures, not videos';
  return null;
}

/**
 * The /{page}/feed fields of a post whose pictures each open their own page
 * (child_attachments). Facebook's re-ordering is off, so the cards stay in the
 * order they were written; its own end card only with card_end. Null when the post has no cards.
 */
export function facebookCardsFields(
  settings:
    | Pick<FacebookDto, 'cards' | 'url' | 'card_button' | 'card_end'>
    | undefined,
  media: Media[] | undefined,
  withButton = true
) {
  const cards = settings?.cards;
  if (!cards?.length) return null;
  return {
    link: settings?.url || cards[0].link,
    child_attachments: cards.map((card, i) => ({
      link: card.link,
      picture: media![i].path,
      ...(card.name ? { name: card.name } : {}),
      ...(card.description ? { description: card.description } : {}),
      ...(withButton && settings?.card_button
        ? {
            call_to_action: {
              type: settings.card_button,
              value: { link: card.link },
            },
          }
        : {}),
    })),
    multi_share_optimized: false,
    multi_share_end_card: !!settings?.card_end,
  };
}
