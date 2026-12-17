import { getIllustrationForItem } from '../../config/illustrationMap';
import WinterSvg from './WinterIllustrations';

export default function WinterIllustration({
  itemKey,
  decorative = false,
  className = 'w-10 h-10 shrink-0',
}) {
  const { key, alt } = getIllustrationForItem(itemKey);

  return (
    <WinterSvg
      iconKey={key}
      alt={decorative ? '' : alt}
      className={className}
    />
  );
}
