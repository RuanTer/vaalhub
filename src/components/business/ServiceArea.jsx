import { TOWN_NAMES } from '../../lib/area';

/** "Do customers come to you, or do you go to them?" on the Add business form. */
export default function ServiceArea({ base, value, onChange }) {
  const { travels, reach, towns } = value;
  const set = (patch) => onChange({ ...value, ...patch });
  const card = (on) => `flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-[15px] ${on ? 'border-vaal-orange-500 bg-vaal-orange-50 font-semibold' : 'border-gray-300 bg-white'}`;
  const radio = 'h-4 w-4 shrink-0 accent-vaal-orange-600';
  const others = TOWN_NAMES.filter((t) => t !== base);
  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-gray-700">How do you work? <span className="text-red-500">*</span></legend>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className={card(travels === 'no')}><input type="radio" name="travels" required className={radio} checked={travels === 'no'} onChange={() => set({ travels: 'no', reach: '', towns: [] })} />Customers come to me</label>
          <label className={card(travels === 'yes')}><input type="radio" name="travels" required className={radio} checked={travels === 'yes'} onChange={() => set({ travels: 'yes' })} />I go to customers</label>
        </div>
      </fieldset>
      {travels === 'yes' && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-gray-700">Where do you work? <span className="text-red-500">*</span></legend>
          <div className="grid gap-2">
            <label className={card(reach === 'own')}><input type="radio" name="reach" required className={radio} checked={reach === 'own'} onChange={() => set({ reach: 'own', towns: [] })} />Only {base || 'my town'}</label>
            <label className={card(reach === 'some')}><input type="radio" name="reach" required className={radio} checked={reach === 'some'} onChange={() => set({ reach: 'some' })} />{base || 'My town'} and some other towns</label>
            {reach === 'some' && (
              <div className="flex flex-wrap gap-2 pb-1 pl-1">
                {others.map((t) => (
                  <button key={t} type="button" aria-pressed={towns.includes(t)} className={towns.includes(t) ? 'chip-active' : 'chip'}
                    onClick={() => set({ towns: towns.includes(t) ? towns.filter((x) => x !== t) : [...towns, t] })}>{t}</button>
                ))}
              </div>
            )}
            <label className={card(reach === 'all')}><input type="radio" name="reach" required className={radio} checked={reach === 'all'} onChange={() => set({ reach: 'all', towns: [] })} />The whole Vaal Triangle</label>
          </div>
          <p className="mt-2 text-xs text-gray-500">You will show in every town you choose, after the businesses based there. One listing is enough.</p>
        </fieldset>
      )}
    </div>
  );
}
