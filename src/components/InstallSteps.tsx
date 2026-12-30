export const installSteps = [
  "Unzip the file into a permanent folder. Don't import from inside the ZIP, and don't delete the folder afterwards.",
  'Open the Figma desktop app and any Design file.',
  'Go to Plugins → Development → Import plugin from manifest… and choose the manifest.json in that folder.',
  'Run it from Plugins → Development → [plugin name].',
  'To update: download the new version, replace the folder contents, and reopen the plugin.',
];

export function InstallSteps({ name = 'the plugin', steps = installSteps }: { name?: string; steps?: string[] }) {
  return (
    <ol className="grid gap-3">
      {steps.map((step, i) => (
        <li key={i} className="flex gap-3.5">
          <span className="grid h-8 w-8 flex-none place-items-center rounded-full gradient-fill font-head text-sm font-bold text-white">{i + 1}</span>
          <span className="pt-1 text-[15px] text-[#3d3a4c]">{step.replace('[plugin name]', name)}</span>
        </li>
      ))}
    </ol>
  );
}
