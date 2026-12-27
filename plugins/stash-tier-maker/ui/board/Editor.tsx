import { ActionButton } from '../controls';
import { Modal } from '../Modal';
import { score, type Tier } from '../model';
import { addBelow, addTier, bandTop, removeTier, swapTiers } from './bands';
import { api, createElement, useState } from '@shared/stash';

export function Editor({ board, save, close }: any) {
  const [tiers, set] = useState(board.tiers),
    [dest, setDest] = useState<Record<string, string>>({});
  const change = (i: number, fields: any) =>
    set(tiers.map((r: Tier, j: number) => (i === j ? { ...r, ...fields } : r)));
  const swap = (i: number, j: number) => set(swapTiers(tiers, i, j));
  const missing = board.tiers.filter(
    (t: Tier) => board.rows[t.id].length && !tiers.some((v: Tier) => t.id === v.id),
  );
  const ordered = tiers.every((t: Tier, i: number) => t.low >= 0 && t.low < bandTop(tiers, i));
  const valid =
    ordered &&
    tiers.every((t: Tier) => t.name.trim()) &&
    missing.every((t: Tier) => tiers.some((v: Tier) => v.id === dest[t.id]));
  const { Form } = api.libraries.Bootstrap;
  return (
    <Modal
      title="Edit tiers"
      close={close}
      wide
      footer={[
        <ActionButton key="cancel" title="Cancel" onClick={close} />,
        <ActionButton
          key="save"
          title="Save tiers"
          glyph="Check"
          className="tm-primary"
          disabled={!valid}
          onClick={() => save({ tiers, destinations: dest })}
        />,
      ]}
    >
      {tiers.map((t: Tier, i: number) => {
        return (
          <div className="tm-edit-tier" key={t.id}>
            <Form.Control
              value={t.color}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => change(i, { color: e.target.value })}
              type="color"
              aria-label={'Color ' + t.name}
            />
            <Form.Control
              className="text-input"
              value={t.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => change(i, { name: e.target.value })}
              aria-label={'Tier name ' + (i + 1)}
              maxLength={120}
            />
            <Form.Control
              key={t.low}
              className="text-input"
              type="number"
              min={0}
              max={9.9}
              step={0.1}
              defaultValue={score(t.low)}
              onBlur={(e: React.FocusEvent<HTMLInputElement>) =>
                e.target.value && change(i, { low: Math.round(Number(e.target.value) * 10) })
              }
              aria-label={'Lowest rating in ' + t.name}
              title={'Lowest rating in ' + t.name}
            />
            <small className="tm-band-top">{'to ' + score(bandTop(tiers, i))}</small>
            <ActionButton
              title={'Add above ' + t.name}
              glyph="Plus"
              compact
              onClick={() => set(addTier(tiers, i))}
            />
            <ActionButton
              title={'Move ' + t.name + ' up'}
              glyph="ChevronUp"
              disabled={!i}
              compact
              onClick={() => swap(i, i - 1)}
            />
            <ActionButton
              title={'Move ' + t.name + ' down'}
              glyph="ChevronDown"
              disabled={i === tiers.length - 1}
              compact
              onClick={() => swap(i, i + 1)}
            />
            <ActionButton
              title={'Remove ' + t.name}
              glyph="Trash"
              className="tm-danger"
              disabled={tiers.length === 1}
              compact
              onClick={() => set(removeTier(tiers, i))}
            />
          </div>
        );
      })}
      <ActionButton title="Add tier below" glyph="Plus" onClick={() => set(addBelow(tiers))} />
      {missing.map((t: Tier) => (
        <label key={t.id}>
          {'Move ' + board.rows[t.id].length + ' cards from ' + t.name + ' to'}
          <Form.Control
            as="select"
            className="input-control"
            value={dest[t.id] || ''}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setDest({ ...dest, [t.id]: e.target.value })
            }
          >
            {[['', 'Choose a tier'], ...tiers.map((v: Tier) => [v.id, v.name])].map(([id, text]) => (
              <option key={id} value={id}>
                {text}
              </option>
            ))}
          </Form.Control>
        </label>
      ))}
      {!ordered && <p role="alert">Each tier’s lowest rating must be below the one above it.</p>}
      {ordered && !valid && <p role="alert">Check tier names and destinations.</p>}
    </Modal>
  );
}
