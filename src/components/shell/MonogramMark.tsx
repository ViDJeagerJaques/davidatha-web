export function MonogramMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="8 8 134 134"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M62 15.5H88V28.5H84V58H88V71H62V58H66V28.5H62Z
           M41 29.5H64.5V55.5H60.5V72H89.5V55.5H85.5V29.5H109Q111 29.5 111 31.5V46H105L91.5 86H94.5V103.5H55.5V86H58.5L45 46H39V31.5Q39 29.5 41 29.5Z
           M51.5 104H98.5Q102 104 102 107.5V127.5L97 134H53L48 127.5V107.5Q48 104 51.5 104Z
           M60 114H90Q91.5 114 91.5 115.5V122.5Q91.5 124 90 124H60Q58.5 124 58.5 122.5V115.5Q58.5 114 60 114Z"
      />
    </svg>
  );
}
