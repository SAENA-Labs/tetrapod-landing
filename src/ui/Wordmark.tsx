// Each stem shares the same corner radius and angled terminal as the top bar.
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 258 32"
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden="true"
    >
      <path d="M0 4Q0 0 4 0H30V9H20V32H10V9H0Z" />
      <path d="M32 5Q32 0 37 0H60L57 8H42V12H56V20H42V24H60V32H37Q32 32 32 27Z" />
      <path d="M62 0H92V9H82V32H72V9H59Z" />
      <path d="M94 0H114Q125 0 125 10Q125 18 119 20L126 32H114L108 22H104V32H94ZM104 8V14H112Q115 14 115 11T112 8Z" />
      <path d="M126 32L137 3Q138 0 141 0H151L164 32H153L151 26H139L137 32ZM142 18H149L145 8Z" />
      <path d="M165 0H183Q195 0 195 12T183 24H175V32H165ZM175 8V16H181Q185 16 185 12T181 8Z" />
      <path d="M196 14Q196 0 210 0H216Q230 0 230 14V18Q230 32 216 32H210Q196 32 196 18ZM206 14V18Q206 23 211 23H215Q220 23 220 18V14Q220 9 215 9H211Q206 9 206 14Z" />
      <path d="M232 0H244Q258 0 258 14V18Q258 32 244 32H232ZM242 9V23H243Q248 23 248 18V14Q248 9 243 9Z" />
    </svg>
  );
}
