import { useEffect, useState } from 'react';
import { Check, Link2, Mail, MessageCircle, X } from 'lucide-react';

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
}

const SHARE_IMAGE_SRC = '/src/assets/images/avian_social_share_card_v2_1797165264916.jpg';
const SHARE_DOMAIN = 'avian-vector-cursor.ai.studio';
const SHARE_URL = `https://${SHARE_DOMAIN}`;
const SHARE_TITLE = 'Avian Vector Cursor – Scroll-Reactive Top-Down Bird';
const SHARE_TEXT =
  'Avian Vector Cursor — Scroll-reactive top-down flying bird SVG cursor with 8-frame wing morphing and 4-way flight turns. Concept and design by Rodrigo Jiménez. Built with Google AI Studio.';

export function ShareCardModal({ open, onClose, onNotify }: ShareCardModalProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const encodedUrl = encodeURIComponent(SHARE_URL);
  const encodedText = encodeURIComponent(SHARE_TEXT);
  const encodedTitle = encodeURIComponent(SHARE_TITLE);
  const encodedTextWithUrl = encodeURIComponent(`${SHARE_TEXT} ${SHARE_URL}`);

  const socialChannels = [
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      icon: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      icon: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      name: 'Threads',
      href: `https://www.threads.net/intent/post?text=${encodedTextWithUrl}`,
      icon: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32l-1.757-1.18c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" />
        </svg>
      ),
    },
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodedTextWithUrl}`,
      icon: <MessageCircle className="h-3.5 w-3.5" />,
    },
    {
      name: 'Email',
      href: `mailto:?subject=${encodedTitle}&body=${encodedTextWithUrl}`,
      icon: <Mail className="h-3.5 w-3.5" />,
    },
  ];

  const handleCopyUrl = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(SHARE_URL);
      } else {
        const ta = document.createElement('textarea');
        ta.value = SHARE_URL;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedUrl(true);
      onNotify('Share link copied to clipboard');
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      onNotify('Copy the URL directly from your address bar');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="share-modal-title"
              className="font-display text-base font-bold tracking-tight text-slate-900"
            >
              Share
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Share Avian Vector Cursor on social media or copy the direct link
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Social Link Preview */}
        <div className="p-5 sm:p-6">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#f8f9fb]">
            <div className="aspect-[1200/630] w-full overflow-hidden bg-slate-900">
              {imgFailed ? (
                <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-white">
                  <span className="font-display text-2xl font-bold">Avian Vector Cursor</span>
                  <span className="mt-1 text-xs text-slate-300">
                    Scroll-Reactive Top-Down Bird · 8-Frame Wing Morphing
                  </span>
                </div>
              ) : (
                <img
                  src={SHARE_IMAGE_SRC}
                  alt="Avian Vector Cursor preview"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="border-t border-slate-200 bg-white px-4 py-3">
              <div className="truncate font-mono text-[11px] text-slate-500">{SHARE_DOMAIN}</div>
              <div className="mt-0.5 font-display text-sm font-bold text-slate-900">
                {SHARE_TITLE}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Explore a scroll-reactive top-down flying bird SVG cursor with 8-frame wing morphing, 4-way flight turns, and one-click code export.
              </p>
              <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                Concept and design by Rodrigo Jiménez. Built with Google AI Studio.
              </p>
            </div>
          </div>

          {/* Social Share Channels & Copy Link */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {socialChannels.map((channel) => (
                <a
                  key={channel.name}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 active:scale-95"
                >
                  {channel.icon}
                  <span>{channel.name}</span>
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 active:scale-95"
            >
              {copiedUrl ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
