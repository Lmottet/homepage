// The shell prompt line that opens every Page (`$ whoami` on Home): terminal flavour, not Content. The command is a
// literal shell command, the same in every Locale.
export function Prompt({ command }: Readonly<{ command: string }>) {
  return (
    <div data-prompt='' className='text-muted'>
      <span className='font-medium text-accent'>$</span> {command}
    </div>
  );
}
