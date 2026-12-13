export default function LicenseBadge({ license, url }: { license: string; url: string }) {
  return (
    <a href={url} rel="license noreferrer" target="_blank"
      className="inline-block rounded border border-sun px-2 py-0.5 text-xs font-semibold text-sun">
      {license}
    </a>
  );
}
