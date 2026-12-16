import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";

// label={null} : pas de libellé (quand le champ est déjà dans un <Field>)
export default function TelephoneField({ value, onChange, label = "Téléphone WhatsApp" }) {
  return (
    <div>
      {label && <label className="mb-1.5 block text-sm font-semibold text-ink">{label}</label>}
      <PhoneInput
        international
        defaultCountry="BJ"
        value={value}
        onChange={onChange}
        placeholder="+229 01 97 00 00 00"
        className="phone-input-custom"
      />
    </div>
  );
}
