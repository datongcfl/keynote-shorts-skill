import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));

try {
  process.loadEnvFile(join(project, ".env"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const appId = process.env.VOLC_TTS_APP_ID?.trim();
const accessToken = process.env.VOLC_TTS_ACCESS_TOKEN?.trim();
if (!appId || !accessToken) {
  throw new Error(
    "缂哄皯 VOLC_TTS_APP_ID 鎴?VOLC_TTS_ACCESS_TOKEN锛堣閰嶇疆鍦?.env 鎴栫郴缁熺幆澧冨彉閲忎腑锛?,
  );
}

const episodeArg =
  process.argv[2] ||
  "src/templates/keynote-shorts/episodes/ep01-ai-workflow.json";
const episodePath = resolve(project, episodeArg);

const bundledFfprobe = join(
  project,
  "node_modules",
  "@remotion",
  "compositor-win32-x64-msvc",
  "ffprobe.exe",
);
const ffprobeBin = existsSync(bundledFfprobe) ? bundledFfprobe : "ffprobe";

function measureDurationSec(filePath) {
  const out = execFileSync(
    ffprobeBin,
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    { encoding: "utf8" },
  ).trim();
  const sec = Number.parseFloat(out);
  if (!Number.isFinite(sec) || sec <= 0) {
    throw new Error(`鏃犳硶璇诲彇闊抽鏃堕暱: ${filePath} (杈撳嚭: ${out})`);
  }
  return Number(sec.toFixed(3));
}

function stripHighlightMarkers(text) {
  return text.replace(/\*\*/g, "").trim();
}

async function synthesizeVolc(speaker, text, speechRate = 5) {
  let lastFetchErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(
        "https://openspeech.bytedance.com/api/v3/tts/unidirectional",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Api-App-Id": appId,
            "X-Api-Access-Key": accessToken,
            "X-Api-Resource-Id": "seed-tts-2.0",
          },
          body: JSON.stringify({
            user: { uid: "keynote-shorts-cli" },
            req_params: {
              text,
              speaker,
              audio_params: {
                format: "mp3",
                sample_rate: 24000,
                speech_rate: speechRate,
              },
            },
          }),
          signal: AbortSignal.timeout(45000),
        },
      );

      const raw = await res.text();
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${raw}`);
      }

      const audioChunks = [];
      let lastError = null;
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        let obj;
        try {
          obj = JSON.parse(trimmed);
        } catch {
          continue;
        }
        if (obj.code && obj.code !== 0 && obj.code !== 20000000) {
          lastError = `${obj.code}: ${obj.message ?? JSON.stringify(obj)}`;
        }
        if (typeof obj.data === "string" && obj.data.length > 0) {
          audioChunks.push(Buffer.from(obj.data, "base64"));
        }
      }

      if (audioChunks.length === 0) {
        throw new Error(lastError || `鏈繑鍥為煶棰戞暟鎹? ${raw.slice(0, 300)}`);
      }

      return Buffer.concat(audioChunks);
    } catch (err) {
      lastFetchErr = err;
      if (attempt < 3) {
        await new Promise((r) => setTimeout(r, 600 * attempt));
      }
    }
  }
  throw lastFetchErr;
}

async function main() {
  const episode = JSON.parse(await readFile(episodePath, "utf8"));
  const speaker = episode.voice?.speaker ?? "zh_male_liufei_uranus_bigtts";
  const defaultRate = episode.voice?.speechRate ?? 6;
  const leadInSec = episode.voice?.leadInSec ?? 0.14;
  const cueGapSec = 0.16;
  const tailPadSec = episode.voice?.tailPadSec ?? 0.34;
  const transitionSec = episode.transitionSec ?? 0.28;

  const voiceRelDir = join("keynote-shorts", "voice", episode.slug);
  const voiceAbsDir = join(project, "public", voiceRelDir);
  await rm(voiceAbsDir, { recursive: true, force: true });
  await mkdir(voiceAbsDir, { recursive: true });

  console.log(
    `姝ｅ湪涓恒€?{episode.title}銆嶆寜鍙ョ簿鍑嗗悎鎴愯眴鍖?2.0 閰嶉煶锛堥煶鑹? ${speaker}锛?..`,
  );

  let totalAudioSec = 0;

  for (let i = 0; i < episode.scenes.length; i++) {
    const scene = episode.scenes[i];
    const rawSubs = scene.subtitles ?? [];
    if (rawSubs.length === 0) {
      console.log(`- 璺宠繃绗?${i + 1} 骞?(${scene.id})锛氭棤瀛楀箷鍙);
      continue;
    }

    const rate = scene.voice?.speechRate ?? defaultRate;
    const idxStr = String(i + 1).padStart(2, "0");
    let cursorSec = leadInSec;
    const syncedSubs = [];

    for (let j = 0; j < rawSubs.length; j++) {
      const entry = rawSubs[j];
      const displayText = typeof entry === "string" ? entry : entry.text;
      const spokenText = stripHighlightMarkers(displayText);

      const buf = await synthesizeVolc(speaker, spokenText, rate);
      const hash = createHash("sha256").update(buf).digest("hex").slice(0, 8);
      const cueStr = String(j + 1).padStart(2, "0");
      const filename = `${idxStr}-${scene.id}-c${cueStr}-${hash}.mp3`;
      const absFile = join(voiceAbsDir, filename);
      const relSrc = `keynote-shorts/voice/${episode.slug}/${filename}`;

      await writeFile(absFile, buf);
      const cueDur = measureDurationSec(absFile);
      totalAudioSec += cueDur;

      const startSec = Number(cursorSec.toFixed(3));
      const endSec = Number((cursorSec + cueDur).toFixed(3));
      cursorSec = endSec + cueGapSec;

      syncedSubs.push({
        text: displayText,
        startSec,
        endSec,
        audioSrc: relSrc,
      });
    }

    const voiceEndSec = syncedSubs[syncedSubs.length - 1].endSec;
    const isLast = i === episode.scenes.length - 1;
    const syncedDurationSec = Number(
      (voiceEndSec + tailPadSec + (isLast ? 0 : transitionSec)).toFixed(2),
    );

    scene.subtitles = syncedSubs;
    scene.durationSec = syncedDurationSec;
    scene.voice = {
      speechRate: rate,
    };

    console.log(
      `鉁?${idxStr} [${scene.id}] ${syncedSubs.length} 鍙ョ簿纭榻?-> 闀滃ご鎬婚暱 ${syncedDurationSec.toFixed(2)}s`,
    );
  }

  episode.voice = {
    speaker,
    speechRate: defaultRate,
    leadInSec,
    tailPadSec,
  };

  await writeFile(episodePath, `${JSON.stringify(episode, null, 2)}\n`, "utf8");
  console.log(
    `\n鍏ㄩ儴瀹屾垚锛佸叡 ${episode.scenes.length} 骞曪紝鍑€浜哄０鎬婚暱 ${totalAudioSec.toFixed(2)}s锛屽瓧骞曚笌璇煶宸?1:1 閫愬彞姣瀵归綈锛乣,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

