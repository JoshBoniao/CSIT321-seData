export default function AuthField({
  id,
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  inputRef,
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold text-[#183044]"
      >
        {label}
      </label>

      <input
        ref={inputRef}
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        className="w-full rounded-lg border border-[#dce5ea] bg-white px-3.5 py-2.5 text-sm text-[#183044] placeholder-[#8ba0b0] transition focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/20 focus:outline-none"
      />
    </div>
  );
}