// 1. Teachable Machine 모델 URL
const MODEL_URL = "https://teachablemachine.withgoogle.com/models/7T_0SVqmG/";
const HISTORY_KEY = "animal_face_history_v1";
let model = null;
let lastResultSummary = null;
let lastCompareSummary = null;

// 2. 9종 동물상 데이터 (티처블 머신 실제 이름과 100% 일치)
const animalData = {
    "강아지상": {
        emoji: "🐶",
        desc: "눈꼬리가 살짝 내려가고 둥근 눈매로 순하고 친근하며 다정한 인상이 매력입니다.",
        tip: "자연스러운 웨이브 헤어와 부드러운 브라운 음영 메이크업이 잘 어울려요. 니트나 둥근 카라 셔츠처럼 포근한 무드를 추천합니다.",
        male: ["박보검", "정해인", "송중기", "강다니엘"],
        female: ["박보영", "안유진", "한지민", "민지"]
    },
    "고양이상": {
        emoji: "🐱",
        desc: "눈꼬리가 살짝 올라가고 가로로 길며 턱선이 날렵해 세련되고 도도한 분위기가 느껴집니다.",
        tip: "아이라인 꼬리를 살짝 올려 또렷한 눈매를 강조해 보세요. 깔끔한 슬랙스나 핏한 실루엣의 모노톤 룩이 매력을 살려줍니다.",
        male: ["원빈", "강동원", "시우민", "태민"],
        female: ["예지", "한예슬", "해린", "안소희"]
    },
    "여우상": {
        emoji: "🦊",
        desc: "눈매가 가늘고 길며 콧대와 광대가 도드라져 영리하고 카리스마 있는 매력이 있습니다.",
        tip: "윤곽을 가볍게 살리는 쉐딩과 세미 매트 립이 잘 어울려요. 브이넥 상의나 세련된 골드 액세서리로 포인트를 줘 보세요.",
        male: ["이준기", "서인국", "황민현", "연준"],
        female: ["제니", "경리", "전종서", "채령"]
    },
    "토끼상": {
        emoji: "🐰",
        desc: "크고 동그란 눈과 작은 코, 맑고 사랑스러운 동안 이미지가 특징입니다.",
        tip: "볼 중앙에 생기 있는 핑크·코랄 블러셔를 톡톡 얹어보세요. 가벼운 앞머리나 밝은 파스텔 톤 상의가 맑은 인상을 극대화합니다.",
        male: ["정국", "정원", "수호", "수빈"],
        female: ["나연", "아이유", "수지", "지수"]
    },
    "꼬부기/개구리상": {
        emoji: "🐸",
        desc: "가로로 시원한 입매와 동그란 눈이 어우러져 밝고 장난기 넘치는 인상입니다.",
        tip: "촉촉한 글로시 립으로 시원한 입매를 돋보이게 해보세요. 캐주얼한 데님이나 산뜻한 컬러 포인트 코디와 찰떡이에요.",
        male: ["이승기", "종현", "JR", "윤두준"],
        female: ["하연수", "예리", "솔라", "유정"]
    },
    "사슴상": {
        emoji: "🦌",
        desc: "맑고 커다란 눈망울과 우아한 분위기가 돋보이는 청순한 인상입니다.",
        tip: "과한 색조보다는 결을 살린 눈썹과 깔끔한 속눈썹 표현이 최고예요. 목선을 드러내는 스타일링과 아이보리·베이지 룩을 추천합니다.",
        male: ["성찬", "김재중", "차은우", "최강창민"],
        female: ["윤아", "설윤", "문채원", "신예은"]
    },
    "공룡상": {
        emoji: "🦖",
        desc: "입매가 시원하고 눈매와 턱선이 뚜렷해 강렬함과 반전 매력이 공존합니다.",
        tip: "또렷한 이목구비 자체가 포인트이므로 깔끔한 베이스 메이크업만으로도 충분해요. 셔츠나 스트리트 무드의 오버핏 아우터가 잘 어울립니다.",
        male: ["텐", "이준기", "김우빈", "공유"],
        female: ["카리나", "전소연", "지효", "배두나"]
    },
    "다람쥐/햄스터상": {
        emoji: "🐹",
        desc: "웃을 때 볼이 통통하게 올라오며 작고 오밀조밀한 이목구비가 귀엽고 발랄합니다.",
        tip: "애교살과 볼에 은은한 살구·피치 톤을 더하면 귀여운 매력이 배가돼요. 포근한 가디건이나 짧은 기장의 경쾌한 코디를 추천합니다.",
        male: ["지성", "기현", "한", "호시"],
        female: ["츄", "레이", "김채원", "사나"]
    },
    "뱀상": {
        emoji: "🐍",
        desc: "가늘고 날카로운 눈매와 또렷한 입술 선이 신비롭고 매혹적인 분위기를 만듭니다.",
        tip: "딥한 로즈·버건디 계열 립이나 깔끔한 슬릭 헤어로 시크한 분위기를 살려보세요. 실버 주얼리와 블랙·차콜 룩이 잘 어울립니다.",
        male: ["우도환", "이동욱", "류준열", "현진"],
        female: ["김소연", "임지연", "차예련", "청하"]
    }
};

// 케미 조합 문구 (9종 모든 조합 45가지 전용 멘트)
function getChemistryInfo(a, b) {
    if (a === b) {
        const sameTexts = {
            "강아지상": { title: "강아지상 + 강아지상: 햇살 멍뭉이 듀오!", score: 97, desc: "둘 다 다정하고 해맑아서 만나기만 하면 웃음꽃이 피어나는 힐링 조합이에요." },
            "고양이상": { title: "고양이상 + 고양이상: 시크한 도도 커플!", score: 94, desc: "서로의 적당한 거리를 존중하면서도 묘하게 취향이 딱 맞는 감각적인 사이예요." },
            "여우상": { title: "여우상 + 여우상: 눈치 백단 센스 듀오!", score: 93, desc: "말하지 않아도 의도를 찰떡같이 알아채는 똑 부러진 두뇌 회전의 소유자들이에요." },
            "토끼상": { title: "토끼상 + 토끼상: 몽글몽글 과즙 듀오!", score: 98, desc: "맑고 사랑스러운 에너지가 두 배로 커져 주변 분위기까지 환하게 만들어 줘요." },
            "꼬부기/개구리상": { title: "꼬부기/개구리상 + 꼬부기/개구리상: 텐션 폭발 찐친!", score: 96, desc: "시원시원하고 유쾌한 성격이 똑 닮아서 어디를 가든 에너자이저가 되는 조합이에요." },
            "사슴상": { title: "사슴상 + 사슴상: 청초한 그림체 듀오!", score: 95, desc: "맑은 눈망울과 차분한 분위기가 어우러져 한 폭의 수채화 같은 케미를 보여줘요." },
            "공룡상": { title: "공룡상 + 공룡상: 카리스마 반전 듀오!", score: 92, desc: "겉보기엔 강렬해 보이지만 둘만 있으면 장난꾸러기가 되는 듬직한 사이예요." },
            "다람쥐/햄스터상": { title: "다람쥐/햄스터상 + 다람쥐/햄스터상: 귀염뽀짝 볼빵빵 듀오!", score: 97, desc: "작고 소중한 에너지가 모여 쉴 새 없이 재잘거리는 귀여운 베스트 프렌드예요." },
            "뱀상": { title: "뱀상 + 뱀상: 치명적인 무드 듀오!", score: 91, desc: "신비롭고 세련된 아우라가 배가되어 어디서나 시선을 사로잡는 매력적인 조합이에요." }
        };
        return sameTexts[a] || {
            title: `${a} + ${b}: 데칼코마니 찐친 케미!`,
            score: 96,
            desc: "같은 동물상끼리 만나 분위기와 텐션이 똑 닮았어요! 말하지 않아도 통하는 편안한 사이입니다."
        };
    }

    const pair = [a, b].sort().join("|");
    const specials = {
        "강아지상|고양이상": { title: "강아지상 + 고양이상: 찰떡궁합!", score: 98, desc: "다정하고 활발한 매력과 시크한 매력이 완벽하게 균형을 이루는 최고의 조합이에요." },
        "강아지상|여우상": { title: "강아지상 + 여우상: 설레는 반전 케미!", score: 94, desc: "순하고 따뜻한 매력에 똑 부러진 카리스마가 더해져 서로에게 자꾸 끌리는 조합입니다." },
        "강아지상|토끼상": { title: "강아지상 + 토끼상: 인간 비타민 조합!", score: 96, desc: "둘이 함께 있기만 해도 주변이 환해지는 사랑스럽고 순한 에너지가 가득해요." },
        "강아지상|꼬부기/개구리상": { title: "강아지상 + 꼬부기/개구리상: 웃음 보장 활력 듀오!", score: 95, desc: "친화력 좋은 두 사람이 만나면 처음 본 날부터 10년 지기처럼 편안하고 즐거워요." },
        "강아지상|사슴상": { title: "강아지상 + 사슴상: 포근한 온기 조합!", score: 93, desc: "맑고 순수한 두 사람의 분위기가 어우러져 보고만 있어도 마음이 편안해지는 사이예요." },
        "강아지상|공룡상": { title: "강아지상 + 공룡상: 댕댕이와 듬직한 반전!", score: 92, desc: "부드러운 미소와 뚜렷한 카리스마가 만나 서로의 매력을 더 또렷하게 살려줘요." },
        "강아지상|다람쥐/햄스터상": { title: "강아지상 + 다람쥐/햄스터상: 힐링 뿜뿜 순둥 듀오!", score: 97, desc: "다정함과 발랄함이 만나서 같이 있으면 하루 종일 기분이 좋아지는 조합이에요." },
        "강아지상|뱀상": { title: "강아지상 + 뱀상: 온냉 매력 극과 극!", score: 89, desc: "따뜻한 햇살 같은 매력과 서늘하고 시크한 무드가 만나 묘한 설렘을 만들어내요." },

        "고양이상|여우상": { title: "고양이상 + 여우상: 치명적인 시크 듀오!", score: 94, desc: "감각적이고 눈치가 빠른 두 사람! 서로의 취향과 센스를 찰떡같이 알아봐요." },
        "고양이상|토끼상": { title: "고양이상 + 토끼상: 새침함과 사랑스러움!", score: 95, desc: "도도해 보이는 눈매와 맑은 동안 매력이 어우러져 반전 케미가 빛나는 조합이에요." },
        "고양이상|꼬부기/개구리상": { title: "고양이상 + 꼬부기/개구리상: 반전 텐션 파트너!", score: 90, desc: "차분한 시크미에 상큼한 장난기가 더해져 의외로 죽이 잘 맞는 유쾌한 사이예요." },
        "고양이상|사슴상": { title: "고양이상 + 사슴상: 영화 주인공 비주얼!", score: 96, desc: "도도한 세련미와 청순한 우아함이 만나 어디서든 시선을 사로잡는 조합입니다." },
        "고양이상|공룡상": { title: "고양이상 + 공룡상: 냉미남·냉미녀 아우라!", score: 93, desc: "뚜렷한 이목구비와 날렵한 선이 만나 화보 같은 분위기를 연출하는 조합이에요." },
        "고양이상|다람쥐/햄스터상": { title: "고양이상 + 다람쥐/햄스터상: 톰과 제리 찰떡 케미!", score: 94, desc: "새침한 매력과 귀여운 발랄함이 주고받으며 지루할 틈이 없는 재미있는 사이예요." },
        "고양이상|뱀상": { title: "고양이상 + 뱀상: 매혹적인 무드 최강자!", score: 92, desc: "묘하게 닮은 신비로운 분위기 덕분에 단둘이 있어도 존재감이 남다른 조합이에요." },

        "여우상|토끼상": { title: "여우상 + 토끼상: 주토피아 찰떡 듀오!", score: 97, desc: "영리한 카리스마와 맑고 순수한 매력이 만나 환상의 호흡을 자랑하는 조합이에요." },
        "여우상|꼬부기/개구리상": { title: "여우상 + 꼬부기/개구리상: 센스와 유머의 만남!", score: 91, desc: "재치 있는 입담과 시원한 리액션이 어우러져 대화할수록 빠져드는 사이예요." },
        "여우상|사슴상": { title: "여우상 + 사슴상: 신비로운 동화 속 조합!", score: 93, desc: "날렵한 세련미와 맑고 우아한 분위기가 대비되어 서로를 더욱 돋보이게 해요." },
        "여우상|공룡상": { title: "여우상 + 공룡상: 카리스마 파워 듀오!", score: 92, desc: "어디서든 존재감이 뚜렷한 두 사람이 만나 멋진 시너지를 내는 조합이에요." },
        "여우상|다람쥐/햄스터상": { title: "여우상 + 다람쥐/햄스터상: 반전 매력 티키타카!", score: 90, desc: "도회적인 매력과 톡톡 튀는 귀여움이 섞여 함께 있으면 색다른 재미가 생겨요." },
        "여우상|뱀상": { title: "여우상 + 뱀상: 범접 불가 시크 끝판왕!", score: 94, desc: "가늘고 매혹적인 눈매가 닮아 눈빛만으로도 통하는 감각적인 조합이에요." },

        "토끼상|꼬부기/개구리상": { title: "토끼상 + 꼬부기/개구리상: 상큼 발랄 과즙 케미!", score: 95, desc: "동글동글하고 밝은 에너지가 만나 주변을 기분 좋게 만드는 비타민 같은 사이예요." },
        "토끼상|사슴상": { title: "토끼상 + 사슴상: 순백의 청순 듀오!", score: 96, desc: "맑고 깨끗한 인상이 닮아서 함께 있을 때 가장 포근하고 예쁜 조화를 이뤄요." },
        "토끼상|공룡상": { title: "토끼상 + 공룡상: 듬직함과 귀여움의 조화!", score: 97, desc: "뚜렷하고 강렬한 인상과 동글동글한 사랑스러움이 만나 반전 매력이 터지는 궁합이에요." },
        "토끼상|다람쥐/햄스터상": { title: "토끼상 + 다람쥐/햄스터상: 소동물 귀염 폭발!", score: 98, desc: "작고 사랑스러운 분위기가 만나 보기만 해도 미소가 지어지는 최고의 힐링 듀오예요." },
        "토끼상|뱀상": { title: "토끼상 + 뱀상: 순수함과 매혹의 대비!", score: 88, desc: "정반대의 분위기가 만나 오히려 서로의 개성을 극대화해 주는 매력적인 조합이에요." },

        "꼬부기/개구리상|사슴상": { title: "꼬부기/개구리상 + 사슴상: 산뜻하고 맑은 조화!", score: 91, desc: "시원한 미소와 청아한 분위기가 어우러져 기분 좋은 청량감을 주는 사이예요." },
        "꼬부기/개구리상|공룡상": { title: "꼬부기/개구리상 + 공룡상: 시원시원 쿨한 조합!", score: 93, desc: "입매와 표정이 시원한 두 사람! 솔직하고 담백하게 잘 통하는 든든한 친구 같아요." },
        "꼬부기/개구리상|다람쥐/햄스터상": { title: "꼬부기/개구리상 + 다람쥐/햄스터상: 웃음 끊이지 않는 조합!", score: 96, desc: "장난기 넘치고 발랄한 에너지가 만나면 시간 가는 줄 모르고 즐거운 시간이 돼요." },
        "꼬부기/개구리상|뱀상": { title: "꼬부기/개구리상 + 뱀상: 반전 케미 스파크!", score: 87, desc: "장난스러운 웃음이 시크한 긴장감을 부드럽게 풀어주는 의외의 찰떡 궁합이에요." },

        "사슴상|공룡상": { title: "사슴상 + 공룡상: 우아함과 강인함의 만남!", score: 94, desc: "부드럽고 선한 눈빛과 또렷한 카리스마가 만나 드라마 같은 분위기를 만들어요." },
        "사슴상|다람쥐/햄스터상": { title: "사슴상 + 다람쥐/햄스터상: 순한 숲속 친구들!", score: 95, desc: "부담 없이 편안하고 귀여운 분위기로 함께 있으면 마음이 몽글몽글해지는 사이예요." },
        "사슴상|뱀상": { title: "사슴상 + 뱀상: 신비로운 아우라 조합!", score: 90, desc: "청순한 맑음과 매혹적인 깊이가 공존해 볼수록 매력에 빠져드는 조합이에요." },

        "공룡상|다람쥐/햄스터상": { title: "공룡상 + 다람쥐/햄스터상: 덩치 케미 반전 듀오!", score: 95, desc: "시원시원한 카리스마와 오밀조밀한 귀여움이 만나 기분 좋은 반전 매력을 뽐내요." },
        "공룡상|뱀상": { title: "공룡상 + 뱀상: 압도적 포스 듀오!", score: 91, desc: "또렷하고 강렬한 분위기가 만나 시크하고 힙한 에너지를 만들어내는 조합이에요." },

        "다람쥐/햄스터상|뱀상": { title: "다람쥐/햄스터상 + 뱀상: 큐티와 시크의 만남!", score: 89, desc: "통통 튀는 발랄함과 차분한 카리스마가 어우러져 서로의 빈틈을 채워주는 사이예요." }
    };

    if (specials[pair]) {
        return specials[pair];
    }

    return {
        title: `${a} + ${b}: 서로를 빛내는 꿀케미!`,
        score: 88 + ((a.length + b.length) % 10),
        desc: "서로 다른 매력 포인트를 가지고 있어서 함께 있을 때 더욱 다채롭고 시너지가 넘치는 조합이에요."
    };
}

// 3. HTML 요소 가져오기
const tabSolo = document.getElementById("tab-solo");
const tabCompare = document.getElementById("tab-compare");
const soloInputSection = document.getElementById("solo-input-section");
const compareInputSection = document.getElementById("compare-input-section");

const imageInput = document.getElementById("image-upload");
const dropZone = document.getElementById("drop-zone");
const previewImage = document.getElementById("preview-image");
const previewPlaceholder = document.getElementById("preview-placeholder");
const analyzeBtn = document.getElementById("analyze-btn");

const compareUpload1 = document.getElementById("compare-upload-1");
const compareDrop1 = document.getElementById("compare-drop-1");
const comparePreview1 = document.getElementById("compare-preview-1");
const comparePlaceholder1 = document.getElementById("compare-placeholder-1");

const compareUpload2 = document.getElementById("compare-upload-2");
const compareDrop2 = document.getElementById("compare-drop-2");
const comparePreview2 = document.getElementById("compare-preview-2");
const comparePlaceholder2 = document.getElementById("compare-placeholder-2");
const compareAnalyzeBtn = document.getElementById("compare-analyze-btn");

const loadingSection = document.getElementById("loading-section");
const loadingEmoji = document.getElementById("loading-emoji");
const loadingMessage = document.getElementById("loading-message");

const resultSection = document.getElementById("result-section");
const analysisMode = document.getElementById("analysis-mode");
const resultEmoji = document.getElementById("result-emoji");
const resultTitle = document.getElementById("result-title");
const subAnimalCombo = document.getElementById("sub-animal-combo");
const resultDesc = document.getElementById("result-desc");
const styleTipText = document.getElementById("style-tip-text");
const celebName = document.getElementById("celeb-name");
const resultBars = document.getElementById("result-bars");

const compareResultSection = document.getElementById("compare-result-section");
const compareAnalysisMode = document.getElementById("compare-analysis-mode");
const compareEmoji1 = document.getElementById("compare-emoji-1");
const compareTitle1 = document.getElementById("compare-title-1");
const comparePercent1 = document.getElementById("compare-percent-1");
const compareEmoji2 = document.getElementById("compare-emoji-2");
const compareTitle2 = document.getElementById("compare-title-2");
const comparePercent2 = document.getElementById("compare-percent-2");
const chemiTitle = document.getElementById("chemi-title");
const chemiScore = document.getElementById("chemi-score");
const chemiGaugeFill = document.getElementById("chemi-gauge-fill");
const chemiDesc = document.getElementById("chemi-desc");
const compareBars1 = document.getElementById("compare-bars-1");
const compareBars2 = document.getElementById("compare-bars-2");

const saveImgBtn = document.getElementById("save-img-btn");
const shareBtn = document.getElementById("share-btn");
const retryBtn = document.getElementById("retry-btn");
const compareSaveImgBtn = document.getElementById("compare-save-img-btn");
const compareShareBtn = document.getElementById("compare-share-btn");
const compareRetryBtn = document.getElementById("compare-retry-btn");

const historySection = document.getElementById("history-section");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history-btn");

let hasUploadedImage = false;
let hasCompare1 = false;
let hasCompare2 = false;
let loadingTimer = null;

// 모드 탭 전환
tabSolo.addEventListener("click", function () {
    tabSolo.classList.add("active");
    tabCompare.classList.remove("active");
    soloInputSection.style.display = "block";
    compareInputSection.style.display = "none";
    compareResultSection.style.display = "none";
});

tabCompare.addEventListener("click", function () {
    tabCompare.classList.add("active");
    tabSolo.classList.remove("active");
    soloInputSection.style.display = "none";
    compareInputSection.style.display = "block";
    resultSection.style.display = "none";
});

// 로딩 애니메이션
const loadingEmojis = ["🐶", "🐱", "🦊", "🐰", "🦌", "🦖", "🐹", "🐸", "🐍"];
const loadingMessages = [
    "눈매와 분위기를 분석하고 있어요 ✨",
    "어느 동물과 가장 닮았는지 비교 중이에요 🔍",
    "두근두근, 어떤 결과가 나올까요? 🌟",
    "거의 다 됐어요! 잠시만 기다려 주세요!"
];

function startLoading() {
    let idx = 0;
    loadingEmoji.textContent = loadingEmojis[0];
    loadingMessage.textContent = loadingMessages[0];

    resultSection.style.display = "none";
    compareResultSection.style.display = "none";
    loadingSection.style.display = "block";
    loadingSection.scrollIntoView({ behavior: "smooth" });

    loadingTimer = setInterval(function () {
        idx++;
        loadingEmoji.textContent = loadingEmojis[idx % loadingEmojis.length];
        loadingMessage.textContent = loadingMessages[Math.floor(idx / 2) % loadingMessages.length];
    }, 300);
}

function stopLoading() {
    clearInterval(loadingTimer);
    loadingTimer = null;
    loadingSection.style.display = "none";
}

// 4. 파일 업로드 공통 연결 함수 (혼자 + 비교 2칸)
function bindUploadArea(inputEl, dropEl, imgEl, placeholderEl, onLoaded) {
    function handleFiles(files) {
        if (!files || files.length === 0) return;

        if (files.length > 1) {
            alert("한 번 분석할 때 이미지는 1장만 선택할 수 있습니다.");
            inputEl.value = "";
            return;
        }

        const file = files[0];
        if (!file.type.startsWith("image/")) {
            alert("이미지 파일(JPG, PNG 등)만 업로드할 수 있습니다.");
            inputEl.value = "";
            return;
        }

        const reader = new FileReader();
        reader.onload = function (e) {
            imgEl.src = e.target.result;
            imgEl.style.display = "block";
            placeholderEl.style.display = "none";
            onLoaded(true);
        };
        reader.readAsDataURL(file);
    }

    inputEl.addEventListener("change", function (event) {
        handleFiles(event.target.files);
    });

    dropEl.addEventListener("click", function () {
        inputEl.click();
    });

    dropEl.addEventListener("dragover", function (event) {
        event.preventDefault();
        dropEl.classList.add("drag-over");
    });

    dropEl.addEventListener("dragleave", function () {
        dropEl.classList.remove("drag-over");
    });

    dropEl.addEventListener("drop", function (event) {
        event.preventDefault();
        dropEl.classList.remove("drag-over");
        handleFiles(event.dataTransfer.files);
    });
}

bindUploadArea(imageInput, dropZone, previewImage, previewPlaceholder, function (ok) {
    hasUploadedImage = ok;
});
bindUploadArea(compareUpload1, compareDrop1, comparePreview1, comparePlaceholder1, function (ok) {
    hasCompare1 = ok;
});
bindUploadArea(compareUpload2, compareDrop2, comparePreview2, comparePlaceholder2, function (ok) {
    hasCompare2 = ok;
});

// 5. Teachable Machine 모델 불러오기 및 예측 (원본 비율 캔버스로 통일)
async function loadModel() {
    if (model) return model;

    const modelURL = MODEL_URL + "model.json";
    const metadataURL = MODEL_URL + "metadata.json";
    model = await tmImage.load(modelURL, metadataURL);
    return model;
}

function runTemporaryAnalysis() {
    const names = Object.keys(animalData);
    const rawScores = names.map(function () {
        return Math.random() + 0.05;
    });

    const total = rawScores.reduce(function (sum, score) {
        return sum + score;
    }, 0);

    const results = names.map(function (name, index) {
        return {
            name: name,
            percent: Number(((rawScores[index] / total) * 100).toFixed(1))
        };
    });

    results.sort(function (a, b) {
        return b.percent - a.percent;
    });

    return results;
}

async function analyzeImageElement(imgEl) {
    try {
        const loadedModel = await loadModel();

        // CSS로 잘린 크기가 아니라 원본 이미지 비율 그대로 분석
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = imgEl.naturalWidth;
        tempCanvas.height = imgEl.naturalHeight;
        const ctx = tempCanvas.getContext("2d");
        ctx.drawImage(imgEl, 0, 0);

        const predictions = await loadedModel.predict(tempCanvas);

        const formatted = predictions.map(function (item) {
            return {
                name: item.className,
                percent: Number((item.probability * 100).toFixed(1))
            };
        });

        formatted.sort(function (a, b) {
            return b.percent - a.percent;
        });

        return { results: formatted, isRealModel: true };
    } catch (error) {
        console.warn("모델을 불러오지 못해 임시 분석 모드로 실행합니다.", error);
        return { results: runTemporaryAnalysis(), isRealModel: false };
    }
}

// 막대 그래프 그리는 공통 함수 (혼자 테스트 / 친구 케미 공용)
function renderBarsInto(containerEl, items) {
    containerEl.innerHTML = "";
    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const emoji = animalData[item.name] ? animalData[item.name].emoji : "✨";

        const row = document.createElement("div");
        row.className = i === 0 ? "bar-row is-top" : "bar-row";

        const labelLine = document.createElement("div");
        labelLine.className = "bar-label-line";

        const nameSpan = document.createElement("span");
        nameSpan.textContent = i === 0 ? `👑 ${emoji} ${item.name}` : `${emoji} ${item.name}`;

        const percentSpan = document.createElement("span");
        percentSpan.textContent = `${item.percent}%`;

        labelLine.appendChild(nameSpan);
        labelLine.appendChild(percentSpan);

        const track = document.createElement("div");
        track.className = "bar-track";

        const fill = document.createElement("div");
        fill.className = "bar-fill";
        fill.style.width = `${item.percent}%`;

        track.appendChild(fill);
        row.appendChild(labelLine);
        row.appendChild(track);
        containerEl.appendChild(row);
    }
}

// 6. 최근 분석 기록 저장 / 출력 (혼자 테스트 + 친구 케미 모두 지원)
function getHistory() {
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveHistory(entry) {
    const list = getHistory();
    list.unshift(entry);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 5)));
    renderHistory();
}

function renderHistory() {
    const list = getHistory();
    if (list.length === 0) {
        historySection.style.display = "none";
        return;
    }

    historyList.innerHTML = "";
    for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const li = document.createElement("li");
        li.className = "history-item";

        const mainSpan = document.createElement("span");
        mainSpan.className = "history-item-main";

        const subSpan = document.createElement("span");
        subSpan.className = "history-item-sub";

        if (item.type === "compare") {
            mainSpan.textContent = `${item.emoji1} ${item.name1} + ${item.emoji2} ${item.name2}`;
            subSpan.textContent = `케미 ${item.score}% · ${item.time}`;
        } else {
            mainSpan.textContent = `${item.emoji} ${item.name} (${item.percent}%)`;
            subSpan.textContent = `${item.genderLabel} · ${item.time}`;
        }

        li.appendChild(mainSpan);
        li.appendChild(subSpan);
        historyList.appendChild(li);
    }

    historySection.style.display = "block";
}

clearHistoryBtn.addEventListener("click", function () {
    localStorage.removeItem(HISTORY_KEY);
    renderHistory();
});

// 7. 혼자 테스트 결과 출력
function renderResults(results, selectedGender, isRealModel) {
    const filtered = results.filter(function (item) {
        return item.name !== "늑대상";
    });

    const topResult = filtered[0];
    const secondResult = filtered[1];
    const info = animalData[topResult.name];
    const secondInfo = secondResult ? animalData[secondResult.name] : null;

    const topEmoji = info ? info.emoji : "✨";
    const secondEmoji = secondInfo ? secondInfo.emoji : "✨";

    // 정상 작동 시 안내 멘트 숨김 (오류 시에만 임시 모드 안내 표시)
    analysisMode.textContent = isRealModel
        ? ""
        : "※ 모델을 불러오지 못해 임시 분석 모드로 표시됩니다.";

    resultEmoji.textContent = topEmoji;
    resultTitle.textContent = `${topResult.name} (${topResult.percent}%)`;

    if (secondResult) {
        subAnimalCombo.textContent = `${secondEmoji} ${secondResult.name} ${secondResult.percent}%가 섞인 ${topEmoji} ${topResult.name}!`;
        subAnimalCombo.style.display = "inline-block";
    } else {
        subAnimalCombo.style.display = "none";
    }

    celebName.innerHTML = "";
    let celebList = [];
    if (info) {
        resultDesc.textContent = info.desc;
        styleTipText.textContent = info.tip;
        celebList = info[selectedGender];
        for (let i = 0; i < celebList.length; i++) {
            const tag = document.createElement("span");
            tag.className = "celeb-tag";
            tag.textContent = celebList[i];
            celebName.appendChild(tag);
        }
    } else {
        resultDesc.textContent = "해당 동물상의 특징 설명을 준비 중입니다.";
        styleTipText.textContent = "깔끔한 기본 스타일링과 자연스러운 미소가 잘 어울려요!";
    }

    renderBarsInto(resultBars, filtered);

    lastResultSummary = {
        emoji: topEmoji,
        name: topResult.name,
        percent: topResult.percent,
        comboText: secondResult ? `${secondEmoji} ${secondResult.name} ${secondResult.percent}%가 섞인 ${topEmoji} ${topResult.name}` : "",
        celebs: celebList.join(", ")
    };

    const now = new Date();
    const timeText = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
    saveHistory({
        type: "solo",
        emoji: topEmoji,
        name: topResult.name,
        percent: topResult.percent,
        genderLabel: selectedGender === "male" ? "남성" : "여성",
        time: timeText
    });

    resultSection.style.display = "block";
    resultSection.scrollIntoView({ behavior: "smooth" });
}

function wait(ms) {
    return new Promise(function (resolve) {
        setTimeout(resolve, ms);
    });
}

// 8. 혼자 테스트 버튼 클릭
analyzeBtn.addEventListener("click", async function () {
    if (!hasUploadedImage) {
        alert("먼저 분석할 사진을 1장 업로드해 주세요!");
        return;
    }

    const genderInput = document.querySelector('input[name="gender"]:checked');
    const selectedGender = genderInput ? genderInput.value : "female";

    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "분석 중...";
    startLoading();

    const minDelay = wait(1500);
    const analysis = await analyzeImageElement(previewImage);
    await minDelay;

    stopLoading();
    renderResults(analysis.results, selectedGender, analysis.isRealModel);

    analyzeBtn.disabled = false;
    analyzeBtn.textContent = "동물상 분석하기";
});

// 9. 나와 친구 케미 분석 버튼 클릭
compareAnalyzeBtn.addEventListener("click", async function () {
    if (!hasCompare1 || !hasCompare2) {
        alert("나와 친구(연인)의 사진을 각각 1장씩 모두 올려주세요!");
        return;
    }

    compareAnalyzeBtn.disabled = true;
    compareAnalyzeBtn.textContent = "케미 분석 중...";
    startLoading();

    const minDelay = wait(1500);
    const res1 = await analyzeImageElement(comparePreview1);
    const res2 = await analyzeImageElement(comparePreview2);
    await minDelay;

    const filtered1 = res1.results.filter(function (i) { return i.name !== "늑대상"; });
    const filtered2 = res2.results.filter(function (i) { return i.name !== "늑대상"; });
    const top1 = filtered1[0];
    const top2 = filtered2[0];

    const emoji1 = animalData[top1.name] ? animalData[top1.name].emoji : "✨";
    const emoji2 = animalData[top2.name] ? animalData[top2.name].emoji : "✨";
    const chemi = getChemistryInfo(top1.name, top2.name);

    // 정상 작동 시 안내 멘트 숨김 (오류 시에만 임시 모드 안내 표시)
    compareAnalysisMode.textContent = (res1.isRealModel && res2.isRealModel)
        ? ""
        : "※ 모델을 불러오지 못해 임시 분석 모드로 표시됩니다.";

    compareEmoji1.textContent = emoji1;
    compareTitle1.textContent = top1.name;
    comparePercent1.textContent = `${top1.percent}%`;

    compareEmoji2.textContent = emoji2;
    compareTitle2.textContent = top2.name;
    comparePercent2.textContent = `${top2.percent}%`;

    // 콜론(:)을 기준으로 2줄로 나누어 안정감 있게 표시
    if (chemi.title.includes(": ")) {
        const parts = chemi.title.split(": ");
        chemiTitle.innerHTML = `${parts[0]}<br>${parts[1]}`;
    } else {
        chemiTitle.textContent = chemi.title;
    }

    chemiScore.textContent = `케미 지수 ${chemi.score}%`;
    chemiDesc.textContent = chemi.desc;

    // 막대 게이지 애니메이션 (0% -> 점수%로 부드럽게 차오름)
    chemiGaugeFill.style.width = "0%";

    // 나와 친구 각각의 동물상별 닮은 비율 막대 그래프 (상위 5개)
    renderBarsInto(compareBars1, filtered1.slice(0, 5));
    renderBarsInto(compareBars2, filtered2.slice(0, 5));

    lastCompareSummary = {
        emoji1: emoji1,
        name1: top1.name,
        percent1: top1.percent,
        emoji2: emoji2,
        name2: top2.name,
        percent2: top2.percent,
        title: chemi.title,
        score: chemi.score,
        desc: chemi.desc
    };

    // 최근 분석 기록에 케미 결과도 저장
    const now = new Date();
    const timeText = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
    saveHistory({
        type: "compare",
        emoji1: emoji1,
        name1: top1.name,
        emoji2: emoji2,
        name2: top2.name,
        score: chemi.score,
        time: timeText
    });

    stopLoading();
    compareResultSection.style.display = "block";
    compareResultSection.scrollIntoView({ behavior: "smooth" });

    setTimeout(function () {
        chemiGaugeFill.style.width = `${chemi.score}%`;
    }, 50);

    compareAnalyzeBtn.disabled = false;
    compareAnalyzeBtn.textContent = "두 사람의 케미 보기";
});

// 텍스트가 지정 너비를 넘으면 자동으로 폰트 크기를 줄여 한 줄에 맞추는 함수
function drawFitText(ctx, text, x, y, maxWidth, startSize, minSize, fontWeight = "bold") {
    let fontSize = startSize;
    ctx.font = `${fontWeight} ${fontSize}px sans-serif`;
    while (ctx.measureText(text).width > maxWidth && fontSize > minSize) {
        fontSize -= 1;
        ctx.font = `${fontWeight} ${fontSize}px sans-serif`;
    }
    ctx.fillText(text, x, y);
}

// 긴 문장을 두 줄 길이가 최대한 비슷하도록 균형 있게(text-wrap: balance 효과) 나누어 그리는 함수
function drawBalancedText(ctx, text, x, startY, maxWidth, lineHeight) {
    const words = text.split(" ");

    if (ctx.measureText(text).width <= maxWidth) {
        ctx.fillText(text, x, startY);
        return startY;
    }

    let bestIndex = -1;
    let minDiff = Infinity;

    for (let i = 1; i < words.length; i++) {
        const line1 = words.slice(0, i).join(" ");
        const line2 = words.slice(i).join(" ");
        const w1 = ctx.measureText(line1).width;
        const w2 = ctx.measureText(line2).width;

        if (w1 <= maxWidth && w2 <= maxWidth) {
            const diff = Math.abs(w1 - w2);
            if (diff < minDiff) {
                minDiff = diff;
                bestIndex = i;
            }
        }
    }

    if (bestIndex !== -1) {
        const line1 = words.slice(0, bestIndex).join(" ");
        const line2 = words.slice(bestIndex).join(" ");
        ctx.fillText(line1, x, startY);
        ctx.fillText(line2, x, startY + lineHeight);
        return startY + lineHeight;
    }

    let line = "";
    let y = startY;
    for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + " ";
        if (ctx.measureText(testLine).width > maxWidth && i > 0) {
            ctx.fillText(line.trim(), x, y);
            line = words[i] + " ";
            y += lineHeight;
        } else {
            line = testLine;
        }
    }
    ctx.fillText(line.trim(), x, y);
    return y;
}

// 10. 혼자 테스트 결과 카드 이미지(PNG) 저장
saveImgBtn.addEventListener("click", function () {
    if (!lastResultSummary) return;

    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 560;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#FDF9F0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#EDD8A8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(40, 40, 640, 480, 32);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";

    ctx.fillStyle = "#8A745C";
    drawFitText(ctx, "나는 어떤 동물을 닮았을까?", 360, 102, 540, 20, 16);

    ctx.font = "96px sans-serif";
    ctx.fillText(lastResultSummary.emoji, 360, 218);

    ctx.fillStyle = "#5C4326";
    drawFitText(ctx, `${lastResultSummary.name} (${lastResultSummary.percent}%)`, 360, 288, 540, 38, 22);

    if (lastResultSummary.comboText) {
        ctx.fillStyle = "#C8963E";
        drawFitText(ctx, lastResultSummary.comboText, 360, 338, 540, 21, 14);
    }

    ctx.strokeStyle = "#F3E5C3";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, 376);
    ctx.lineTo(580, 376);
    ctx.stroke();

    if (lastResultSummary.celebs) {
        ctx.fillStyle = "#8A745C";
        ctx.font = "bold 17px sans-serif";
        ctx.fillText("같은 동물상 대표 연예인", 360, 418);

        ctx.fillStyle = "#4A3928";
        drawFitText(ctx, lastResultSummary.celebs, 360, 456, 540, 23, 15);
    }

    const link = document.createElement("a");
    link.download = `동물상_결과_${lastResultSummary.name}.png`.replace(/\//g, "_");
    link.href = canvas.toDataURL("image/png");
    link.click();
});

// 10-2. 친구 케미 결과 카드 이미지(PNG) 저장
compareSaveImgBtn.addEventListener("click", function () {
    if (!lastCompareSummary) return;

    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 610;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#FDF9F0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#EDD8A8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(40, 40, 640, 530, 32);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";

    ctx.fillStyle = "#8A745C";
    drawFitText(ctx, "나와 친구의 동물상 케미", 360, 96, 540, 20, 16);

    ctx.fillStyle = "#FFFBF2";
    ctx.strokeStyle = "#F2E2BC";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(100, 126, 210, 175, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#8A745C";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("나", 205, 156);
    ctx.font = "68px sans-serif";
    ctx.fillText(lastCompareSummary.emoji1, 205, 226);
    ctx.fillStyle = "#5C4326";
    drawFitText(ctx, lastCompareSummary.name1, 205, 264, 180, 20, 14);
    ctx.fillStyle = "#C8963E";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(`${lastCompareSummary.percent1}%`, 205, 287);

    ctx.fillStyle = "#C8963E";
    ctx.font = "bold 40px sans-serif";
    ctx.fillText("+", 360, 226);

    ctx.fillStyle = "#FFFBF2";
    ctx.strokeStyle = "#F2E2BC";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(410, 126, 210, 175, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#8A745C";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("친구 · 연인", 515, 156);
    ctx.font = "68px sans-serif";
    ctx.fillText(lastCompareSummary.emoji2, 515, 226);
    ctx.fillStyle = "#5C4326";
    drawFitText(ctx, lastCompareSummary.name2, 515, 264, 180, 20, 14);
    ctx.fillStyle = "#C8963E";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(`${lastCompareSummary.percent2}%`, 515, 287);

    ctx.fillStyle = "#5C4326";
    if (lastCompareSummary.title.includes(": ")) {
        const parts = lastCompareSummary.title.split(": ");
        drawFitText(ctx, parts[0], 360, 344, 540, 24, 16, "bold");
        drawFitText(ctx, parts[1], 360, 378, 540, 24, 16, "bold");
    } else {
        drawFitText(ctx, lastCompareSummary.title, 360, 362, 540, 24, 16, "bold");
    }

    ctx.fillStyle = "#FFF4D9";
    ctx.strokeStyle = "#EDD8A8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(275, 398, 170, 38, 19);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#7D5926";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(`케미 지수 ${lastCompareSummary.score}%`, 360, 423);

    const gaugeX = 200;
    const gaugeY = 452;
    const gaugeW = 320;
    const gaugeH = 14;
    const fillW = Math.max(0, Math.min(gaugeW, (gaugeW * lastCompareSummary.score) / 100));

    ctx.fillStyle = "#F6ECD4";
    ctx.beginPath();
    ctx.roundRect(gaugeX, gaugeY, gaugeW, gaugeH, 7);
    ctx.fill();

    ctx.fillStyle = "#E6B85C";
    ctx.beginPath();
    ctx.roundRect(gaugeX, gaugeY, fillW, gaugeH, 7);
    ctx.fill();

    ctx.fillStyle = "#4A3928";
    ctx.font = "17px sans-serif";
    drawBalancedText(ctx, lastCompareSummary.desc, 360, 502, 520, 26);

    const link = document.createElement("a");
    link.download = `동물상_케미_${lastCompareSummary.name1}_${lastCompareSummary.name2}.png`.replace(/\//g, "_");
    link.href = canvas.toDataURL("image/png");
    link.click();
});

// 11. 공유 및 다시하기 버튼들
shareBtn.addEventListener("click", function () {
    const shareText = `나는 [${resultEmoji.textContent} ${resultTitle.textContent}]! 너도 테스트해 봐!`;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(`${shareText} ${window.location.href}`)
            .then(function () { alert("결과와 링크가 클립보드에 복사되었습니다!"); })
            .catch(function () { alert(shareText); });
    } else {
        alert(shareText);
    }
});

compareShareBtn.addEventListener("click", function () {
    const cleanTitle = lastCompareSummary ? lastCompareSummary.title : chemiTitle.textContent;
    const shareText = `우리 케미는 [${cleanTitle}] (${chemiScore.textContent})!`;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(`${shareText} ${window.location.href}`)
            .then(function () { alert("케미 결과와 링크가 클립보드에 복사되었습니다!"); })
            .catch(function () { alert(shareText); });
    } else {
        alert(shareText);
    }
});

retryBtn.addEventListener("click", function () {
    imageInput.value = "";
    previewImage.src = "";
    previewImage.style.display = "none";
    previewPlaceholder.style.display = "block";
    hasUploadedImage = false;
    stopLoading();
    resultSection.style.display = "none";
    window.scrollTo({ top: 0, behavior: "smooth" });
});

compareRetryBtn.addEventListener("click", function () {
    compareUpload1.value = "";
    comparePreview1.src = "";
    comparePreview1.style.display = "none";
    comparePlaceholder1.style.display = "block";
    hasCompare1 = false;

    compareUpload2.value = "";
    comparePreview2.src = "";
    comparePreview2.style.display = "none";
    comparePlaceholder2.style.display = "block";
    hasCompare2 = false;

    chemiGaugeFill.style.width = "0%";
    compareBars1.innerHTML = "";
    compareBars2.innerHTML = "";
    stopLoading();
    compareResultSection.style.display = "none";
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// 초기 기록 불러오기
renderHistory();