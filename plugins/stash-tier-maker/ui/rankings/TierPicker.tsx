import { useUnloadWarning } from '@shared/hooks';
import { api, createElement, Fragment, useLayoutEffect, useRef, useState } from '@shared/stash';
import { orderedRequest } from '../board/useBoardSession';
import { errorText, label } from '../model';
import { placeFromDetail, type DetailItem } from './place';
import type { Placement } from './ranks';
import { TierMenu } from './TierMenu';

type PickerProps = DetailItem & { placement: Placement; refresh: () => void };

export function TierPicker({ kind, item, rating100, placement, refresh }: PickerProps) {
  const client = api.libraries.Apollo?.useApolloClient?.();
  const marker = useRef<HTMLSpanElement>(null);
  const [rating, setRating] = useState<Element>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [picked, pick] = useState('all');
  useUnloadWarning(saving);
  // All is always offered; other lists only once the item is on them.
  const view = placement.lists.some((x) => x.id === picked) ? picked : 'all';
  const held = placement.lists.find((x) => x.id === view)?.tier;
  const current = placement.tiers.find((t) => t.id === held);
  const lists = placement.lists.filter((x) => x.id !== 'all');
  const action =
    (current ? 'Move ' : 'Place ') +
    label(kind).toLowerCase() +
    ' at the end of a tier and update its combined Stash rating. Undo keeps the rating.';

  // RatingSystem has no item ID. Locate only this detail panel's controls.
  useLayoutEffect(() => {
    const node = marker.current;
    setRating(
      kind === 'scenes'
        ? node.closest('.scene-tabs')?.querySelector('.scene-toolbar-group')
        : node
            .closest(kind === 'studios' ? '.studio-head' : '.performer-head')
            ?.querySelector('.quality-group'),
    );
  }, [kind]);

  async function change(tier: string | null) {
    if (saving || tier === (held ?? null)) return;
    setSaving(true);
    setError('');
    try {
      const { value, warning } = await orderedRequest(() =>
        placeFromDetail({ kind, item, rating100 }, placement, view, tier),
      );
      if (warning) setError(warning);
      if (value !== undefined && client) {
        // The verified write uses fetch. Notify Stash's native stars without
        // reloading the player or replacing a more recent manual edit.
        const { cache } = client;
        const id = cache.identify({ __typename: label(kind), id: item });
        if (id)
          cache.modify({
            id,
            fields: { rating100: (old: number | null) => (old === rating100 ? value : old) },
          });
      }
      refresh();
    } catch (e) {
      setError(errorText(e));
      refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <span ref={marker} hidden />
      {rating &&
        api.ReactDOM.createPortal(
          <Fragment>
            {lists.length > 0 && (
              <api.libraries.Bootstrap.Form.Control
                as="select"
                size="sm"
                className="input-control tm-tier-list"
                aria-label="Tier list"
                value={view}
                disabled={saving}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => pick(e.target.value)}
              >
                <option value="all">{'All ' + kind}</option>
                {lists.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </api.libraries.Bootstrap.Form.Control>
            )}
            <TierMenu
              id={'tm-tier-' + kind + '-' + item}
              tiers={placement.tiers}
              current={current}
              action={action}
              saving={saving}
              change={change}
            />
          </Fragment>,
          rating,
        )}
      {error && (
        <div role="alert" className="alert alert-danger">
          {error}
        </div>
      )}
    </>
  );
}
