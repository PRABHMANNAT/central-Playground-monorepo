'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { useParticipants } from '@livekit/components-react';
import {
  MessagesSquare,
  Send,
  ClipboardPaste,
  Copy,
  X,
  Paperclip,
  Download,
  ChevronDown,
  FileText,
  Presentation,
  MapPin,
  Sticker,
  Users,
  LockKeyhole,
  ExternalLink,
} from 'lucide-react';
import { attachmentProblem, fileSize, attachmentChunkBytes } from '@/lib/attachments';
import { readChatClipboard, copyChatImage } from '@/lib/chat-clipboard';
import { isMeetingAvatar, meetingAvatarAttribute } from '@/lib/meeting-avatars';
import type { PanelProps } from './types';
import { Avatar } from '../avatar';
import { Dialog } from '../dialog';
import { previewFromName } from '@/lib/attachment-preview';
import type { Event } from '@/lib/types';
import { stickerLabel } from '@/lib/reaction-library';
import { ReactionIcon, StickerLibrary } from '../reactions';
import { ChatLocationDialog, mapLink, type ChatLocation } from './chat-location';

type SharedImage = { url: string; filename: string };
const messageGroupGap = 5 * 60_000;

function DraftImage({
  file,
  remove,
  disabled,
}: {
  file: File;
  remove: () => void;
  disabled: boolean;
}) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const preview = URL.createObjectURL(file);
    setUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [file]);
  return (
    <div className="chat-draft-image">
      {url && <img src={url} alt={file.name} />}
      <button type="button" aria-label={'Remove ' + file.name} disabled={disabled} onClick={remove}>
        <X size={14} />
      </button>
    </div>
  );
}

function ChatAttachment({
  payload,
  baseUrl,
  kind,
  openImage,
}: {
  payload: Event['payload'];
  baseUrl: string;
  kind: ReturnType<typeof previewFromName>;
  openImage: (image: SharedImage) => void;
}) {
  const [failed, setFailed] = useState(false);
  const filename = String(payload.filename);
  const url = baseUrl + '/' + encodeURIComponent(String(payload.file));
  const previewUrl = url + '?preview=1';
  if (kind === 'image')
    return (
      <div className="chat-image-bubble">
        {failed ? (
          <span className="chat-media-error">Image unavailable</span>
        ) : (
          <button
            className="chat-photo"
            type="button"
            aria-label={'Enlarge ' + filename}
            onClick={() => openImage({ url: previewUrl, filename })}
          >
            <img
              src={previewUrl}
              alt={filename}
              loading="lazy"
              decoding="async"
              onError={() => setFailed(true)}
            />
          </button>
        )}
        <a className="chat-image-download" download href={url} aria-label={'Download ' + filename}>
          <Download size={17} aria-hidden="true" />
        </a>
      </div>
    );
  const FileIcon = /\.(pptx?|odp|key)$/i.test(filename) ? Presentation : FileText;
  const download = (
    <a className="chat-download" download href={url} aria-label={'Download ' + filename}>
      <FileIcon size={19} aria-hidden="true" />
      <span>
        {filename}
        <small>{fileSize(Number(payload.size))}</small>
      </span>
      <Download size={15} aria-hidden="true" />
    </a>
  );
  if (kind !== 'video') return download;
  return (
    <div className="chat-media">
      {failed ? (
        <span className="chat-media-error">Preview unavailable</span>
      ) : (
        <video
          controls
          playsInline
          preload="metadata"
          aria-label={filename}
          src={previewUrl}
          onError={() => setFailed(true)}
        />
      )}
      {download}
    </div>
  );
}
export function ChatPanel({ data, send }: PanelProps) {
  const audienceId = useId();
  const participants = useParticipants();
  const avatarsByAuthor = new Map<string, string | undefined>(
    data.members.map(({ id, avatar }) => [id, avatar ?? undefined]),
  );
  for (const { identity, attributes } of participants) {
    const avatar = attributes[meetingAvatarAttribute];
    if (isMeetingAvatar(avatar)) avatarsByAuthor.set(identity, avatar);
  }
  const [recipient, setRecipient] = useState('');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [tool, setTool] = useState<'stickers' | 'location' | null>(null);
  const toolTrigger = useRef<HTMLButtonElement>(null);
  const [dragging, setDragging] = useState(false);
  const [imageDrafts, setImageDrafts] = useState<Record<string, File[]>>({});
  const draftImages = imageDrafts[recipient] ?? [];
  const text = drafts[recipient] ?? '';
  const editor = useRef<HTMLTextAreaElement>(null);
  const fullImage = useRef<HTMLImageElement>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const member = data.members.find((m) => m.id === recipient);
  const messages = data.events.filter((e) => e.kind === 'chat' || e.kind === 'attachment');
  const peers = new Map<string, string>();
  for (const m of data.members)
    if (m.id !== data.me.id && m.status === 'admitted') peers.set(m.id, m.name);
  const conversations = new Set<string>();
  for (const event of messages) {
    if (typeof event.payload.recipient !== 'string') continue;
    const id = event.actor === data.me.id ? event.payload.recipient : event.actor;
    conversations.add(id);
    if (!peers.has(id))
      peers.set(
        id,
        data.members.find((m) => m.id === id)?.name ??
          (event.actor === id ? event.name : 'Former participant'),
      );
  }
  const audience = recipient ? (peers.get(recipient) ?? 'Former participant') : 'Everyone';
  const canSend = !recipient || member?.status === 'admitted';
  const thread = messages.filter((e) =>
    recipient
      ? (e.actor === data.me.id && e.payload.recipient === recipient) ||
        (e.actor === recipient && e.payload.recipient === data.me.id)
      : !e.payload.recipient,
  );
  const ref = useRef<HTMLDivElement>(null);
  const chooser = useRef<HTMLInputElement>(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [image, setImage] = useState<SharedImage | null>(null);
  const attachmentUrl = '/api/meetings/' + data.meeting.id + '/attachments';
  async function upload(file: File) {
    const error = attachmentProblem(file.name, file.size);
    if (error || file.webkitRelativePath) {
      throw new Error(error || 'Choose a file instead of a folder.');
    }
    setUploadStatus('Uploading ' + file.name + ' · 0%');
    const start = await fetch(attachmentUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: file.name, size: file.size, recipient: recipient || undefined }),
    });
    const result = await start.json();
    if (!start.ok) throw new Error(result.error || 'Upload could not start.');
    for (let offset = 0; offset < file.size; offset += attachmentChunkBytes) {
      const part = file.slice(offset, offset + attachmentChunkBytes);
      const response = await fetch(attachmentUrl + '/' + result.file, {
        method: 'PUT',
        headers: { 'X-File-Offset': String(offset) },
        body: part,
      });
      if (!response.ok) throw new Error((await response.json()).error || 'Upload failed.');
      setUploadStatus(
        'Uploading ' +
          file.name +
          ' · ' +
          Math.floor((100 * (offset + part.size)) / file.size) +
          '%',
      );
    }
    followMessages.current = true;
  }
  async function uploadFiles(files: File[]) {
    if (busy || !canSend || !files.length) return;
    setBusy(true);
    const errors: string[] = [];
    try {
      for (const file of files) {
        try {
          await upload(file);
        } catch (e) {
          errors.push(file.name + ' — ' + (e instanceof Error ? e.message : 'Upload failed.'));
        }
      }
      const count = files.length - errors.length;
      setUploadStatus(
        [
          count ? count + (count === 1 ? ' file' : ' files') + ' sent to ' + audience + '.' : '',
          ...errors,
        ]
          .filter(Boolean)
          .join(' '),
      );
    } finally {
      setBusy(false);
    }
  }
  function stageImages(files: File[]) {
    const valid: File[] = [];
    const errors: string[] = [];
    for (const file of files) {
      const problem = attachmentProblem(file.name, file.size);
      if (problem) errors.push(problem);
      else valid.push(file);
    }
    setImageDrafts((current) => ({
      ...current,
      [recipient]: [...(current[recipient] ?? []), ...valid],
    }));
    setUploadStatus(errors.join(' '));
  }
  function removeImage(file: File) {
    setImageDrafts((current) => ({
      ...current,
      [recipient]: current[recipient]?.filter((item) => item !== file) ?? [],
    }));
  }
  async function pasteClipboard() {
    if (busy || !canSend) return;
    const start = editor.current?.selectionStart ?? text.length;
    const end = editor.current?.selectionEnd ?? start;
    setBusy(true);
    try {
      const clipboard = await readChatClipboard();
      stageImages(clipboard.files);
      if (clipboard.text) {
        const insertion = clipboard.text.slice(0, 2000 - text.length + end - start);
        setDrafts((current) => ({
          ...current,
          [recipient]: text.slice(0, start) + insertion + text.slice(end),
        }));
        requestAnimationFrame(() =>
          editor.current?.setSelectionRange(start + insertion.length, start + insertion.length),
        );
      }
      if (!clipboard.files.length && !clipboard.text)
        setUploadStatus('Copy text or an image first.');
    } catch {
      setUploadStatus('Use Paste in the message field, or press Ctrl+V (⌘V on Mac).');
    } finally {
      setBusy(false);
      requestAnimationFrame(() => editor.current?.focus());
    }
  }
  async function submitDraft() {
    if (busy || !canSend || (!text.trim() && !draftImages.length)) return;
    setBusy(true);
    followMessages.current = true;
    try {
      if (text.trim()) {
        if (!(await send({ type: 'chat', recipient: recipient || undefined, text }))) return;
        setDrafts((current) => ({ ...current, [recipient]: '' }));
      }
      for (const file of draftImages) {
        await upload(file);
        removeImage(file);
      }
      setUploadStatus('');
    } catch (error) {
      setUploadStatus(error instanceof Error ? error.message : 'Could not send. Try again.');
    } finally {
      setBusy(false);
    }
  }
  function closeTool() {
    setTool(null);
    requestAnimationFrame(() => toolTrigger.current?.focus());
  }

  const followMessages = useRef(true);
  useEffect(() => {
    if (followMessages.current)
      ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' });
  }, [recipient, thread.at(-1)?.id]);
  function switchTo(id: string) {
    followMessages.current = true;
    setRecipient(id);
    setUploadStatus('');
    setTool(null);
  }
  async function post(
    content: { text: string } | { sticker: string } | { location: ChatLocation },
  ) {
    if (busy || !canSend) return false;
    setBusy(true);
    followMessages.current = true;
    try {
      return await send({ type: 'chat', recipient: recipient || undefined, ...content });
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="chat-panel"
      data-dragging={dragging}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          setDragging(true);
        }
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void uploadFiles(Array.from(e.dataTransfer.files));
      }}
    >
      <div className="chat-audience" data-private={!!recipient}>
        <label htmlFor={audienceId}>Send to</label>
        <div className="chat-audience-control">
          {recipient ? (
            <LockKeyhole className="chat-audience-icon" size={15} aria-hidden="true" />
          ) : (
            <Users className="chat-audience-icon" size={16} aria-hidden="true" />
          )}
          <select
            id={audienceId}
            value={recipient}
            onChange={(e) => switchTo(e.target.value)}
            disabled={busy}
          >
            <option value="">Everyone</option>
            {Array.from(peers, ([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
            {recipient && !peers.has(recipient) && (
              <option value={recipient}>Former participant</option>
            )}
          </select>
          <ChevronDown className="chat-audience-arrow" size={15} aria-hidden="true" />
        </div>
      </div>
      {!recipient && conversations.size > 0 && (
        <div className="chat-conversations" aria-label="Direct conversations">
          {[...conversations].reverse().map((id) => (
            <button key={id} type="button" disabled={busy} onClick={() => switchTo(id)}>
              <LockKeyhole size={12} />
              {peers.get(id)}
            </button>
          ))}
        </div>
      )}
      <div
        className="chat-messages"
        ref={ref}
        role="log"
        aria-label="Meeting chat"
        onScroll={(e) => {
          const el = e.currentTarget;
          followMessages.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
        }}
      >
        {!thread.length && (
          <div className="chat-empty">
            <div className="chat-empty-icon" aria-hidden="true">
              {recipient ? (
                <LockKeyhole size={29} strokeWidth={1.55} />
              ) : (
                <MessagesSquare size={33} strokeWidth={1.55} />
              )}
            </div>
            <strong>{recipient ? 'Direct chat with ' + audience : 'Start the conversation'}</strong>
            <small>
              {recipient ? 'Visible to the two of you.' : 'Everyone in this meeting can reply.'}
            </small>
          </div>
        )}
        {thread.map((e, index) => {
          const previous = thread[index - 1];
          const continued =
            previous?.actor === e.actor && e.created - previous.created < messageGroupGap;
          const mine = e.actor === data.me.id;
          const preview =
            e.kind === 'attachment' && e.payload.preview === undefined
              ? previewFromName(String(e.payload.filename))
              : e.payload.preview;
          const kind = preview === 'image' || preview === 'video' ? preview : null;
          const isImage = e.kind === 'attachment' && kind === 'image';
          const isText =
            e.kind !== 'attachment' && typeof e.payload.sticker !== 'string' && !e.payload.location;
          const messageText = e.payload.text;
          const created = new Date(e.created);
          const time = (
            <time dateTime={created.toISOString()}>
              {created.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </time>
          );
          return (
            <article
              className={
                'chat-message' + (mine ? ' mine' : '') + (isImage ? ' chat-image-message' : '')
              }
              data-continued={continued}
              aria-label={
                isImage ? 'Image from ' + e.name : continued ? 'Message from ' + e.name : undefined
              }
              key={e.id}
            >
              {!continued && <Avatar name={e.name} avatar={avatarsByAuthor.get(e.actor)} />}
              <div className="chat-message-body">
                {!continued && <strong className="chat-sender">{mine ? 'You' : e.name}</strong>}
                <div className="chat-message-row">
                  {e.kind === 'attachment' ? (
                    <ChatAttachment
                      payload={e.payload}
                      baseUrl={attachmentUrl}
                      kind={kind}
                      openImage={(next) => {
                        setCopyStatus('');
                        setImage(next);
                      }}
                    />
                  ) : typeof e.payload.sticker === 'string' ? (
                    <div
                      className="chat-sticker-message"
                      role="img"
                      aria-label={stickerLabel(e.payload.sticker)}
                    >
                      <ReactionIcon emoji={e.payload.sticker} size={96} />
                    </div>
                  ) : e.payload.location ? (
                    <a
                      className="chat-map"
                      href={mapLink(e.payload.location as ChatLocation)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MapPin size={19} />
                      <span>
                        {(e.payload.location as ChatLocation).label}
                        <small>Open in OpenStreetMap</small>
                      </span>
                      <ExternalLink size={14} />
                    </a>
                  ) : (
                    <p>
                      <span>{String(messageText)}</span> {time}
                    </p>
                  )}
                  {isText && typeof messageText === 'string' && (
                    <button
                      type="button"
                      className="chat-copy-message"
                      aria-label={'Copy message from ' + e.name}
                      title="Copy message"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(messageText);
                          setUploadStatus('Message copied.');
                        } catch {
                          setUploadStatus('Select the message and use Copy.');
                        }
                      }}
                    >
                      <Copy size={13} aria-hidden="true" />
                    </button>
                  )}
                </div>
                {!isText && time}
              </div>
            </article>
          );
        })}
      </div>
      {image && (
        <Dialog open title={image.filename} onClose={() => setImage(null)}>
          <img ref={fullImage} className="chat-image-full" src={image.url} alt={image.filename} />
          <button
            type="button"
            className="button secondary"
            onClick={async () => {
              try {
                if (!fullImage.current) return;
                await copyChatImage(fullImage.current);
                setCopyStatus('Image copied.');
              } catch {
                setCopyStatus('Use the image menu to copy or save this image.');
              }
            }}
          >
            <Copy size={16} /> Copy image
          </button>
          {copyStatus && <p role="status">{copyStatus}</p>}
        </Dialog>
      )}
      {tool === 'stickers' && (
        <Dialog open onClose={closeTool} title={'Send a sticker to ' + audience}>
          <div className="sticker-picker chat-sticker-shelf">
            <StickerLibrary
              onSelect={async (sticker) => {
                if (await post({ sticker })) closeTool();
              }}
            />
          </div>
        </Dialog>
      )}
      {tool === 'location' && (
        <ChatLocationDialog
          audience={audience}
          close={closeTool}
          send={(location) => post({ location })}
        />
      )}
      <input
        ref={chooser}
        type="file"
        multiple
        aria-label="Choose files to share"
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = '';
          void uploadFiles(files);
        }}
      />
      <div role="status" className="panel-helper">
        {dragging
          ? 'Drop files for ' + audience
          : !canSend
            ? 'This participant is unavailable.'
            : uploadStatus}
      </div>
      <div className="chat-composer">
        {draftImages.length > 0 && (
          <div className="chat-draft-images" role="group" aria-label="Images ready to send">
            {draftImages.map((file, index) => (
              <DraftImage
                key={index}
                file={file}
                disabled={busy}
                remove={() => removeImage(file)}
              />
            ))}
          </div>
        )}
        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault();
            void submitDraft();
          }}
        >
          <textarea
            ref={editor}
            rows={1}
            onPaste={(event) => {
              if (busy || !canSend) return;
              const images = Array.from(event.clipboardData.files).filter((file) =>
                file.type.startsWith('image/'),
              );
              if (!images.length) return;
              event.preventDefault();
              stageImages(images);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            aria-label={'Message ' + audience}
            value={text}
            onChange={(e) => setDrafts({ ...drafts, [recipient]: e.target.value })}
            placeholder={'Message ' + audience + '…'}
            maxLength={2000}
            readOnly={busy}
            disabled={!canSend}
          />
          <button
            className="button primary"
            aria-label="Send message"
            disabled={busy || !canSend || (!text.trim() && !draftImages.length)}
          >
            <Send size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </form>
        <div className="chat-tools" role="group" aria-label="Share in this conversation">
          <button
            type="button"
            disabled={busy || !canSend}
            onClick={(event) => {
              toolTrigger.current = event.currentTarget;
              setTool('stickers');
            }}
          >
            <Sticker size={16} aria-hidden="true" />
            Stickers
          </button>
          <button
            type="button"
            disabled={busy || !canSend}
            onClick={(event) => {
              toolTrigger.current = event.currentTarget;
              setTool('location');
            }}
          >
            <MapPin size={16} aria-hidden="true" />
            Location
          </button>
          <button
            type="button"
            title="Documents, presentations, images and other files · 200 MB each"
            disabled={busy || !canSend}
            onClick={() => chooser.current?.click()}
          >
            <Paperclip size={16} aria-hidden="true" />
            Files
          </button>
          <button
            type="button"
            disabled={busy || !canSend}
            onClick={pasteClipboard}
            aria-label="Paste from clipboard"
          >
            <ClipboardPaste size={16} aria-hidden="true" /> Paste
          </button>
        </div>
      </div>
    </div>
  );
}
