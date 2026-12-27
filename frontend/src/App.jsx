import { useState, useEffect, useCallback } from "react";
import {
  Upload,
  Play,
  Mic,
  Film,
  Subtitles,
  Palette,
  Download,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  X,
  Settings,
  Volume2,
  Sparkles,
} from "lucide-react";
import {
  uploadVideo,
  generateCaptions,
  listVoices,
  synthesizeVoice,
  listSfx,
  selectSfx,
  listBrands,
  getDefaultBrand,
  createBrand,
  updateBrand,
  deleteBrand,
  exportVideo,
} from "./services/api";

const STEPS = [
  { id: "upload", label: "رفع الفيديو", icon: Upload },
  { id: "idea", label: "وصف الفكرة", icon: Sparkles },
  { id: "voice", label: "اختيار الصوت", icon: Mic },
  { id: "sfx", label: "المؤثرات الصوتية", icon: Volume2 },
  { id: "captions", label: "التعليقات التوضيحية", icon: Subtitles },
  { id: "brand", label: "الهوية البصرية", icon: Palette },
  { id: "export", label: "معاينة وتصدير", icon: Download },
];

const initialForm = {
  videoFile: null,
  videoPath: null,
  idea: "",
  language: "ar",
  voiceId: "ar_female_1",
  voiceRate: 1,
  voicePitch: 1,
  voicePath: null,
  ideaText: "",
  selectedSfx: [],
  sfxPaths: [],
  captions: [],
  brandId: null,
  brand: null,
  audioPath: null,
  outputPath: null,
  status: "idle",
  error: null,
};

export default function App() {
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [voices, setVoices] = useState([]);
  const current = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  const next = useCallback(() => {
    if (stepIndex < STEPS.length - 1) setStepIndex((i) => i + 1);
  }, [stepIndex]);

  const back = useCallback(() => {
    if (stepIndex > 0) setStepIndex((i) => i - 1);
  }, [stepIndex]);

  const goTo = useCallback((i) => setStepIndex(i), []);

  const reset = useCallback(() => {
    setStepIndex(0);
    setForm(initialForm);
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setForm((f) => ({ ...f, status: "uploading", error: null }));
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await uploadVideo(fd);
      setForm((f) => ({
        ...f,
        videoFile: file,
        videoPath: res.data.file_path,
        status: "idle",
      }));
      next();
    } catch (err) {
      setForm((f) => ({ ...f, status: "idle", error: "فشل رفع الملف" }));
    }
  };

  const handleIdea = (e) => {
    setForm((f) => ({ ...f, idea: e.target.value }));
  };

  const loadVoices = async () => {
    try {
      const res = await listVoices();
      setVoices(res.data);
    } catch (err) {
      console.warn("أصوات غير متاحة", err);
    }
  };

  const handleVoiceSelect = (id) => {
    setForm((f) => ({ ...f, voiceId: id, voicePath: null }));
  };

  const handleGenerateVoice = async () => {
    setForm((f) => ({ ...f, status: "generating" }));
    try {
      const res = await synthesizeVoice(form.idea || "مرحبا", {
        voice_id: form.voiceId,
        rate: form.voiceRate,
        pitch: form.voicePitch,
      });
      setForm((f) => ({ ...f, voicePath: res.data.audio_path, status: "idle" }));
      next();
    } catch (err) {
      setForm((f) => ({ ...f, status: "idle", error: "فشل توليد الصوت" }));
    }
  };

  const handleGenerateCaptions = async () => {
    if (!form.videoPath) return;
    setForm((f) => ({ ...f, status: "transcribing" }));
    try {
      const res = await generateCaptions(form.videoPath, form.language);
      setForm((f) => ({ ...f, captions: res.data.captions, status: "idle" }));
      next();
    } catch (err) {
      setForm((f) => ({ ...f, status: "idle", error: "فشل توليد التعليقات" }));
    }
  };

  const handleSelectSfx = async () => {
    const words = (form.idea || "").split(/\s+/);
    try {
      const res = await selectSfx(words, 4);
      setForm((f) => ({ ...f, selectedSfx: res.data.selected, sfxPaths: res.data.paths }));
      next();
    } catch (err) {
      setForm((f) => ({ ...f, error: "فشل اختيار المؤثرات" }));
    }
  };

  const handleExport = async () => {
    setForm((f) => ({ ...f, status: "exporting" }));
    try {
      // Build mixed audio then export video
      const res = await exportVideo({
        video_path: form.videoPath,
        audio_path: form.voicePath || form.audioPath,
        captions: form.captions,
        brand_id: form.brandId,
        output_name: `final-${Date.now()}.mp4`,
      });
      setForm((f) => ({ ...f, outputPath: res.data.output_path, status: "idle" }));
    } catch (err) {
      setForm((f) => ({ ...f, status: "idle", error: "فشل تصدير الفيديو" }));
    }
  };

  return (
      <div className="min-h-screen bg-gray-50 font-sans">
      <nav className="border-b border-gray-200 bg-white sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
              <Film size={20} />
            </div>
            <span className="font-bold text-primary text-lg">منصة إنتاج الفيديو الذكية</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-600">
            <span>الإصدار 0.1.0</span>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">مفتوح المصدر</span>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <ProgressBar stepIndex={stepIndex} steps={STEPS} />
        <div className="mt-8 space-y-6">
          {current.id === "upload" && <StepUpload form={form} setForm={setForm} handleUpload={handleUpload} next={next} />}
          {current.id === "idea" && <StepIdea form={form} setForm={setForm} handleIdea={handleIdea} back={back} next={next} />}
          {current.id === "voice" && (
            <StepVoice
              form={form}
              setForm={setForm}
              voices={voices}
              loadVoices={loadVoices}
              handleVoiceSelect={handleVoiceSelect}
              handleGenerateVoice={handleGenerateVoice}
              back={back}
              next={next}
            />
          )}
          {current.id === "sfx" && (
            <StepSfx form={form} setForm={setForm} handleSelectSfx={handleSelectSfx} back={back} next={next} />
          )}
          {current.id === "captions" && (
            <StepCaptions form={form} setForm={setForm} handleGenerateCaptions={handleGenerateCaptions} back={back} next={next} />
          )}
          {current.id === "brand" && (
            <StepBrand form={form} setForm={setForm} back={back} next={next} />
          )}
          {current.id === "export" && (
            <StepExport form={form} setForm={setForm} handleExport={handleExport} back={back} reset={reset} />
          )}
        </div>
      </div>
    </div>
  );
}

function ProgressBar({ stepIndex, steps }) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-500">الخطوة {stepIndex + 1} من {steps.length}</span>
        <span className="text-sm font-semibold text-primary">{steps[stepIndex].label}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div className="bg-primary h-2 rounded-full" style={{ width: `${((stepIndex) / (steps.length - 1)) * 100}%` }} />
      </div>
    </div>
  );
}

function StepUpload({ form, setForm, handleUpload, next }) {
  const accept = ".mp4,.mov,.mkv,.avi,.webm";
  return (
    <div className="space-y-5 animate-slide-up">
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Upload className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold">الخطوة 1: رفع الفيديو</h2>
        </div>
        <p className="text-gray-600 mb-6">اختر ملف الفيديو الذي ترغب في تحريره وتحسينه.</p>
        <label className="block cursor-pointer">
          <input
            type="file"
            accept={accept}
            className="sr-only"
            onChange={handleUpload}
          />
          <div className="flex flex-col items-center justify-center gap-3 px-8 py-10 border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50/50 hover:border-primary hover:bg-blue-50 transition-colors">
            <Upload className="w-10 h-10 text-gray-400" />
            <span className="text-gray-700 font-medium">انقر لاختيار ملف الفيديو</span>
            <span className="text-xs text-gray-500">MP4 · MOV · MKV · AVI · WEBM (أقصى 2 جيجابايت)</span>
          </div>
        </label>
        {form.error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {form.error}
          </div>
        )}
        {form.videoPath && (
          <div className="p-3 rounded-lg bg-green-50 border border-green-200 flex items-center gap-3 text-green-700 text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>تم رفع الفيديو: {form.videoFile?.name}</span>
          </div>
        )}
      </div>
      <div className="flex justify-end">
        <button disabled={!form.videoPath} onClick={next} className="btn-primary">
          المتابعة <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

function StepIdea({ form, setForm, handleIdea, back, next }) {
  return (
    <div className="space-y-5 animate-slide-up">
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold">الخطوة 2: وصف الفكرة</h2>
        </div>
        <p className="text-gray-600 mb-4">اكتب وصفًا لمحتوى الفيديو، الهدف، والنمط الإبداعي المراد.</p>
        <textarea
          value={form.idea}
          onChange={handleIdea}
          rows="6"
          className="input"
          placeholder="مثال: شرح مصور لمفهوم الضرب للأطفال، بأسلوب بسيط وواضح، مع مؤثرات صوتية خفيفة وتعليقات توضيحية بالعربية…"
        ></textarea>
        <p className="mt-2 text-xs text-gray-500">هذا الوصف يساعد في اختيار المؤثرات الصوتية المناسبة وتوليد الصوت والتعليقات.</p>
      </div>
      <div className="flex justify-between">
        <button onClick={back} className="btn-secondary">
          <ArrowLeft size={18} /> العودة
        </button>
        <button disabled={!form.idea.trim()} onClick={() => next()} className="btn-primary">
          المتابعة <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

function StepVoice({ form, setForm, voices, loadVoices, handleVoiceSelect, handleGenerateVoice, back, next }) {
  const [loaded, setLoaded] = useState(false);
  const [customFile, setCustomFile] = useState(null);

  useEffect(() => {
    if (!loaded) {
      loadVoices();
      setLoaded(true);
    }
  }, []);

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Mic className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold">الخطوة 3: اختيار الصوت</h2>
        </div>
        <p className="text-gray-600 mb-4">اختر صوتًا ذكاء اصطناعيًا للتعليق الصوتي، أو ارفع صوتًا مخصصًا.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          {voices.map((v) => (
            <button
              key={v.id}
              onClick={() => handleVoiceSelect(v.id)}
              className={`flex flex-col items-center gap-2 p-3 rounded-lg border transition-all ${
                form.voiceId === v.id
                  ? "border-primary bg-blue-50 text-primary shadow"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-100">
                <Mic size={18} />
              </div>
              <span className="text-xs font-medium">{v.name}</span>
              <span className="text-[10px] text-gray-400">{v.language}</span>
            </button>
          ))}
          <button
            onClick={(e) => {
              const input = e.target.closest("label").querySelector('input[type="file"]');
              input.click();
            }}
            className={`flex flex-col items-center gap-2 p-3 rounded-lg border border-dashed transition-all ${
              customFile ? "border-primary bg-blue-50 text-primary" : "border-gray-200 text-gray-600 hover:border-gray-300"
            }`}
          >
            <input type="file" accept="audio/*" className="sr-only" onChange={(e) => setCustomFile(e.target.files[0])} />
            <Upload className="w-10 h-10" />
            <span className="text-xs font-medium">صوت مخصص</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">معدل الكلام</label>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={form.voiceRate}
              onChange={(e) => setForm((f) => ({ ...f, voiceRate: parseFloat(e.target.value) }))}
              className="w-full accent-primary"
            />
            <span className="text-xs text-gray-500">{form.voiceRate}x</span>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">نبرة الصوت</label>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={form.voicePitch}
              onChange={(e) => setForm((f) => ({ ...f, voicePitch: parseFloat(e.target.value) }))}
              className="w-full accent-primary"
            />
            <span className="text-xs text-gray-500">{form.voicePitch}x</span>
          </div>
        </div>

        {customFile && (
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 flex items-center gap-3 text-blue-800 text-sm">
            <Mic className="w-5 h-5" />
            <span>سيتم استخدام الصوت المخصص: {customFile.name}</span>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button onClick={back} className="btn-secondary">
          <ArrowLeft size={18} /> العودة
        </button>
        <button onClick={handleGenerateVoice} className="btn-primary" disabled={form.status === "generating"}>
          {form.status === "generating" ? "جاري التوليد…" : "توليد الصوت والمتابعة"}
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

function StepSfx({ form, setForm, handleSelectSfx, back, next }) {
  return (
    <div className="space-y-5 animate-slide-up">
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Volume2 className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold">الخطوة 4: المؤثرات الصوتية</h2>
        </div>
        <p className="text-gray-600 mb-4">سيتم اختيار المؤثرات تلقائيًا بناءً على وصف الفيديو وتزامنها مع المشاهد.</p>

        <div className="space-y-3">
          {form.selectedSfx.map((sfx, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center gap-3">
                <span className="badge-primary">{sfx.category}</span>
                <span className="text-gray-700 font-medium">{sfx.name}</span>
                <span className="ml-auto text-xs text-gray-500">{Math.round(sfx.duration)} ثانية</span>
              </div>
              {form.sfxPaths[i] && (
                <span className="text-xs text-green-600">جاهز</span>
              )}
            </div>
          ))}
          {form.selectedSfx.length === 0 && (
            <p className="text-gray-500 text-sm italic">لم يتم اختيار مؤثرات بعد. انقر "اختيار وتتابع".</p>
          )}
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={back} className="btn-secondary">
          <ArrowLeft size={18} /> العودة
        </button>
        <button onClick={handleSelectSfx} className="btn-primary">
          اختيار المؤثرات والمتابعة <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

function StepCaptions({ form, setForm, handleGenerateCaptions, back, next }) {
  return (
    <div className="space-y-5 animate-slide-up">
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Subtitles className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold">الخطوة 5: التعليقات التوضيحية</h2>
        </div>
        <p className="text-gray-600 mb-4">توليد تعليقات توضيحية متزامنة مع narration باللغة المختارة.</p>

        <div className="flex items-center gap-3 mb-6">
          <select
            value={form.language}
            onChange={(e) => setForm((f) => ({ ...f, language: e.target.value }))}
            className="input"
          >
            <option value="ar">العربية</option>
            <option value="en">الإنجليزية</option>
          </select>
          <span className="text-xs text-gray-500">لغة التعليقات</span>
        </div>

        <div className="space-y-2">
          {form.captions.map((c, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 bg-gray-50">
              <span className="text-sm font-medium text-gray-800">{c.text}</span>
              <span className="text-xs text-gray-500">{c.start}s → {c.end}s</span>
            </div>
          ))}
          {form.captions.length === 0 && (
            <p className="text-gray-500 text-sm italic">لا توجد تعليقات بعد.</p>
          )}
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={back} className="btn-secondary">
          <ArrowLeft size={18} /> العودة
        </button>
        <button onClick={handleGenerateCaptions} className="btn-primary" disabled={form.status === "transcribing"}>
          {form.status === "transcribing" ? "جاري التوليد…" : "توليد التعليقات والمتابعة"}
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

function StepBrand({ form, setForm, back, next }) {
  const [brands, setBrands] = useState([]);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({});

  const load = async () => {
    try {
      const res = await listBrands();
      setBrands(res.data);
      if (res.data.length === 0) {
        const def = await getDefaultBrand();
        setBrands([def.data]);
        setForm((f) => ({ ...f, brandId: def.data.id, brand: def.data }));
      }
    } catch (err) {
      console.warn("الهويات غير متاحة", err);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const selectBrand = (b) => setForm((f) => ({ ...f, brandId: b.id, brand: b }));

  const fields = [
    { key: "name", label: "اسم الهوية" },
    { key: "primary_color", label: "اللون الأساسي" },
    { key: "secondary_color", label: "اللون الثانوي" },
    { key: "accent_color", label: "لون التمييز" },
    { key: "font", label: "الخط" },
    { key: "caption_style", label: "أسلوب التعليقات" },
    { key: "caption_position", label: "وضع التعليقات" },
    { key: "animation_preset", label: "محرك الحركة" },
  ];

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Palette className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold">الخطوة 6: الهوية البصرية</h2>
        </div>
        <p className="text-gray-600 mb-4">اختر هوية بصرية أو أنشئ جديدة لضمان التوحيد عبر الفيديوهات.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
          {brands.map((b) => (
            <button
              key={b.id}
              onClick={() => selectBrand(b)}
              className={`flex flex-col items-center gap-2 p-3 rounded-lg border transition-all ${
                form.brandId === b.id ? "border-primary bg-blue-50 text-primary shadow" : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-gray-100 border border-gray-200">
                <Palette size={16} />
              </div>
              <span className="text-xs font-medium">{b.name}</span>
            </button>
          ))}
          <button
            onClick={() => setEditing("new")}
            className={`flex flex-col items-center gap-2 p-3 rounded-lg border border-dashed transition-all ${
              editing === "new" ? "border-primary bg-blue-50 text-primary" : "border-gray-200 text-gray-600 hover:border-gray-300"
            }`}
          >
            <Settings size={16} />
            <span className="text-xs font-medium">هوية جديدة</span>
          </button>
        </div>

        {form.brand && (
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: form.brand.primary_color }} />
              <span className="text-sm text-gray-600">أساسي: {form.brand.primary_color}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: form.brand.secondary_color }} />
              <span className="text-sm text-gray-600">ثانوي: {form.brand.secondary_color}</span>
            </div>
          </div>
        )}

        {editing === "new" && (
          <div className="panel space-y-3">
            <h3 className="text-sm font-bold">إنشاء هوية جديدة</h3>
            {fields.map((f) => (
              <div key={f.key} className="flex flex-col gap-1">
                <label className="text-xs text-gray-500">{f.label}</label>
                <input
                  value={draft[f.key] || ""}
                  onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                  className="input"
                />
              </div>
            ))}
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="btn-secondary text-xs">إلغاء</button>
              <button
                onClick={(e) => {
                  (async () => {
                    try {
                      const res = await createBrand(draft);
                      setBrands((prev) => [...prev, res.data]);
                      selectBrand(res.data);
                      setEditing(null);
                      setDraft({});
                    } catch (err) {
                      console.error(err);
                    }
                  })();
                }}
                className="btn-primary text-xs"
              >
                حفظ
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button onClick={back} className="btn-secondary">
          <ArrowLeft size={18} /> العودة
        </button>
        <button disabled={!form.brandId} onClick={() => next()} className="btn-primary">
          المتابعة إلى التصدير <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

function StepExport({ form, setForm, handleExport, back, reset }) {
  return (
    <div className="space-y-5 animate-slide-up">
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Download className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold">الخطوة 7: المعاينة والتصدير</h2>
        </div>
        <p className="text-gray-600 mb-4">اجمع كل العناصر معًا واستخرج الفيديو النهائي بصيغة MP4.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
            <span className="text-xs text-gray-500 block mb-1">الفيديو الأصلي</span>
            <span className="text-sm text-gray-700">{form.videoPath ? form.videoPath.split("/").pop() : "—"}</span>
          </div>
          <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
            <span className="text-xs text-gray-500 block mb-1">الصوت النهائي</span>
            <span className="text-sm text-gray-700">{form.voicePath ? form.voicePath.split("/").pop() : "—"}</span>
          </div>
          <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
            <span className="text-xs text-gray-500 block mb-1">التعليقات</span>
            <span className="text-sm text-gray-700">{form.captions.length} مقطع</span>
          </div>
          <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
            <span className="text-xs text-gray-500 block mb-1">الهوية</span>
            <span className="text-sm text-gray-700">{form.brand?.name || "الافتراضية"}</span>
          </div>
        </div>

        {form.status === "exporting" && (
          <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-blue-300 border-t-primary rounded-full animate-spin" />
            <span className="text-sm text-blue-700">جاري تصدير الفيديو… يُرجى الانتظار</span>
          </div>
        )}

        {form.error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {form.error}
          </div>
        )}

        {form.outputPath && (
          <div className="p-4 rounded-lg bg-green-50 border border-green-200 flex flex-col items-center gap-3">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
            <span className="text-sm font-medium text-green-800">تم تصدير الفيديو بنجاح</span>
            <a
              href={`/outputs/${form.outputPath.split("/").pop()}`}
              download
              className="btn-primary"
            >
              <Download className="w-5 h-5" /> تحميل MP4
            </a>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button onClick={back} className="btn-secondary">
          <ArrowLeft size={18} /> العودة
        </button>
        {!form.outputPath ? (
          <button onClick={handleExport} className="btn-primary" disabled={form.status === "exporting"}>
            {form.status === "exporting" ? "جارٍ التصدير…" : "تصدير الفيديو إلى MP4"}
            <Download size={18} />
          </button>
        ) : (
          <button onClick={reset} className="btn-secondary">
            مشروع جديد <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
