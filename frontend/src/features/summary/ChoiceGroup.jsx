// Tick boxes (multiple) or radio buttons (one). No text input anywhere.
import { CheckSquare, Circle, RadioButton, Square } from '@phosphor-icons/react';

export default function ChoiceGroup({ name, legend, options, value, multiple = false, columns = 2, onChange }) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      <div className={`choice-grid cols-${columns}`}>
        {options.map((o) => {
          const checked = multiple ? value.includes(o.value) : value === o.value;
          const On = multiple ? CheckSquare : RadioButton;
          const Off = multiple ? Square : Circle;
          const Icon = checked ? On : Off;
          const next = () => {
            if (!multiple) return o.value;
            return checked ? value.filter((v) => v !== o.value) : [...value, o.value];
          };
          return (
            <label key={o.value || 'skip'} className={`choice ${checked ? 'checked' : ''}`}>
              <input type={multiple ? 'checkbox' : 'radio'} name={name} checked={checked} onChange={() => onChange(next())} />
              <Icon size={24} weight={checked ? 'fill' : 'regular'} aria-hidden="true" />
              <span>{o.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
