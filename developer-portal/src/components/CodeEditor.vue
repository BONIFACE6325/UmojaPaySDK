<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import axios from 'axios';
import { useEnvStore } from '../stores/env';

const env = useEnvStore();

const props = defineProps<{
  apiKey: string;
  apiSecret: string;
  phone: string;
  amount: number;
  cpClientId: string;
  cpApiKey: string;
}>();

const emit = defineEmits(['update:phone', 'update:amount', 'update:cpClientId', 'update:cpApiKey', 'update:apiKey', 'update:apiSecret']);

const activeTab = ref('nodejs');
const isRunning = ref(false);
const isCopied = ref(false);
const output = ref('');

const languages = [
  { id: 'nodejs', name: 'Node.js', icon: '🟢' },
  { id: 'python', name: 'Python', icon: '🐍' },
  { id: 'php', name: 'PHP', icon: '🐘' },
  { id: 'java', name: 'Java', icon: '☕' },
  { id: 'curl', name: 'cURL', icon: '🔧' }
];

const getBaseCode = (lang: string) => {
  const envMode = env.isLive ? 'production' : 'sandbox';
  
  // ENVIRONMENT AWARE: Use Live credentials in Live mode, Sandbox credentials in Sandbox mode
  const appId = env.isLive 
    ? (props.cpClientId || 'YOUR_CLICKPESA_CLIENT_ID')
    : (props.apiKey || 'YOUR_APP_ID');

  const appSecret = env.isLive 
    ? (props.cpApiKey || 'YOUR_CLICKPESA_API_KEY')
    : (props.apiSecret || 'YOUR_APP_SECRET');

  const phone = props.phone || '255712345678';
  const amount = props.amount || 1000;
  
  switch(lang) {
    case 'nodejs':
      return `// 1. Initialize UmojaPay Client
const { UmojaPay } = require('umojapay-library');

const client = new UmojaPay({
  appId: '${appId}',
  appSecret: '${appSecret}',
  environment: '${envMode}'
});

// 2. Request Payment (Provider detected automatically!)
try {
  const response = await client.requestPayment({
    amount: ${amount},              // Amount in TZS
    phone: '${phone}',     // Customer phone number
    reference: 'ORDER-' + Date.now()
  });
  console.log('Success:', response.transactionId);
} catch (error) {
  console.error('Failed:', error.message);
}`;

    case 'python':
      return `# 1. Initialize UmojaPay Client
from umojapay import UmojaPay
import time

client = UmojaPay(
    app_id='${appId}',
    app_secret='${appSecret}',
    environment='${envMode}'
)

# 2. Request Payment (Provider detected automatically!)
try:
    response = client.request_payment(
        amount=${amount},              # Amount in TZS
        phone='${phone}',     # Customer phone number
        reference=f'ORDER-{int(time.time())}'
    )
    print('Success:', response.transaction_id)
except Exception as e:
    print('Failed:', str(e))`;

    case 'php':
      return `<?php
// 1. Initialize UmojaPay Client
require 'vendor/autoload.php';
use UmojaPay\\UmojaPay;

$client = new UmojaPay([
    'appId' => '${appId}',
    'appSecret' => '${appSecret}',
    'environment' => '${envMode}'
]);

// 2. Request Payment (Provider detected automatically!)
try {
    $response = $client->requestPayment([
        'amount' => ${amount},              // Amount in TZS
        'phone' => '${phone}',     // Customer phone number
        'reference' => 'ORDER-' . time()
    ]);
    echo 'Success: ' . $response->transactionId;
} catch (\\Exception $e) {
    echo 'Failed: ' . $e->getMessage();
}
?>`;

    case 'java':
      return `// 1. Initialize UmojaPay Client
import io.umojapay.sdk.UmojaPay;
import io.umojapay.sdk.models.PaymentResponse;

UmojaPay client = new UmojaPay(
    "${appId}", 
    "${appSecret}", 
    "${envMode}"
);

// 2. Request Payment (Provider detected automatically!)
try {
    PaymentResponse response = client.requestPayment(
        amount: ${amount},
        phone: "${phone}",
        reference: "ORDER-" + System.currentTimeMillis()
    );
    System.out.println("Success: " + response.getTransactionId());
} catch (Exception e) {
    System.err.println("Failed: " + e.getMessage());
}`;

    case 'curl':
      return `# Use the UmojaPay CLI or direct API
# ${env.isLive ? 'PRODUCTION' : 'SANDBOX'} MODE
curl -X POST ${env.isLive ? 'https://api.umojapay.io/v1/payment' : 'http://localhost:4001/api/payment'} \\
  -u "${appId}:${appSecret}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "amount": ${amount},
    "phone": "${phone}",
    "reference": "ORDER-'$(date +%s)'"
  }'`;
    default:
      return '';
  }
};

const codeContent = ref(getBaseCode('nodejs'));

// --- NEW: Helper to extract all values from code ---
const extractValues = (code: string) => {
  const result = {
    amount: props.amount,
    phone: props.phone,
    cpClientId: props.cpClientId,
    cpApiKey: props.cpApiKey,
    apiKey: props.apiKey,
    apiSecret: props.apiSecret
  };

  const amountMatch = code.match(/(?:amount|setAmount|'amount' =>)\s*[:=>( \t]*(\d+)/i);
  if (amountMatch && amountMatch[1]) result.amount = parseInt(amountMatch[1]);

  const phoneMatch = code.match(/(?:phone|setPhone|'phone' =>)\s*[:=>( \t]*['"](\+?\d+)['"]/i);
  if (phoneMatch && phoneMatch[1]) result.phone = phoneMatch[1].replace('+', '');

  const appIdMatch = code.match(/(?:appId|app_id|'appId' =>|client-id)\s*[[:=>( \t]*['"]([^'"]*)['"]/i);
  if (appIdMatch && appIdMatch[1] !== undefined) {
    const val = (appIdMatch[1] === 'YOUR_APP_ID' || appIdMatch[1] === 'YOUR_CLICKPESA_CLIENT_ID') ? '' : appIdMatch[1];
    if (env.isLive) result.cpClientId = val;
    else result.apiKey = val;
  }

  const appSecretMatch = code.match(/(?:appSecret|app_secret|'appSecret' =>|api-key)\s*[[:=>( \t]*['"]([^'"]*)['"]/i);
  if (appSecretMatch && appSecretMatch[1] !== undefined) {
    const val = (appSecretMatch[1] === 'YOUR_APP_SECRET' || appSecretMatch[1] === 'YOUR_CLICKPESA_API_KEY') ? '' : appSecretMatch[1];
    if (env.isLive) result.cpApiKey = val;
    else result.apiSecret = val;
  }

  return result;
};

const lastEnv = ref(env.currentEnv);
const lastTab = ref('nodejs');

// Sync code content when tab changes, env changes, or inputs changes
watch([activeTab, () => env.currentEnv, () => props.phone, () => props.amount, () => props.cpClientId, () => props.cpApiKey], () => {
    // SECURITY: Only rewrite code if the values actually changed from OUTSIDE the code editor
    // (i.e. via the form). If the values in the code already match the new props, don't rewrite.
    const current = extractValues(codeContent.value);
    
    // Check if the environment changed
    const envChanged = env.currentEnv !== lastEnv.value;
    
    const changed = 
      current.amount !== props.amount || 
      current.phone !== props.phone || 
      (env.isLive && current.cpClientId !== props.cpClientId) || 
      (env.isLive && current.cpApiKey !== props.cpApiKey);

    if (envChanged || changed || activeTab.value !== lastTab.value) {
      codeContent.value = getBaseCode(activeTab.value);
      lastTab.value = activeTab.value;
      lastEnv.value = env.currentEnv;
    }
});

// --- NEW: Syntax Highlighting Engine (Single Pass) ---
const syntaxHighlight = (code: string) => {
  if (!code) return '';
  
  const tokens = [
    { type: 'comment',  regex: /(?:\/\/.*|\/\*[\s\S]*?\*\/|#.*)/ },
    { type: 'string',   regex: /(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/ },
    { type: 'keyword',  regex: /(?:\b(?:const|let|var|function|return|try|catch|import|from|require|new|await|async|case|switch|if|else|import|export|class|extends|public|private|protected|static|void|int|long|String|double|float|boolean|PaymentResponse)\b)/ },
    { type: 'number',   regex: /(?:\b\d+\b)/ },
    { type: 'function', regex: /(?:\b\w+(?=\s*\())/ },
    { type: 'symbol',   regex: /(?:[{}()\[\].,:;+\-*/%=!&|<>?])/ }
  ];

  const combinedRegex = new RegExp(
    tokens.map(t => t.regex.source).join('|'),
    'g'
  );

  let lastIndex = 0;
  let html = '';

  // Helper to escape HTML
  const esc = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  code.replace(combinedRegex, (match, offset) => {
    // Add text between matches (untyped)
    if (offset > lastIndex) {
      html += esc(code.substring(lastIndex, offset));
    }

    // Identify which type matched
    let type = 'plain';
    for (const token of tokens) {
      if (new RegExp('^' + token.regex.source + '$').test(match)) {
        type = token.type;
        break;
      }
    }

    html += `<span class="hl-${type}">${esc(match)}</span>`;
    lastIndex = offset + match.length;
    return match;
  });

  // Add remaining text
  if (lastIndex < code.length) {
    html += esc(code.substring(lastIndex));
  }

  return html;
};

const highlightedCode = computed(() => syntaxHighlight(codeContent.value));

// --- NEW: Bidirectional Sync (Code to Form) ---
const parseAndSync = () => {
    const current = extractValues(codeContent.value);
    
    if (current.amount !== props.amount) emit('update:amount', current.amount);
    if (current.phone !== props.phone) emit('update:phone', current.phone);
    if (current.cpClientId !== props.cpClientId) emit('update:cpClientId', current.cpClientId);
    if (current.cpApiKey !== props.cpApiKey) emit('update:cpApiKey', current.cpApiKey);
    if (current.apiKey !== props.apiKey) emit('update:apiKey', current.apiKey);
    if (current.apiSecret !== props.apiSecret) emit('update:apiSecret', current.apiSecret);
};

// Sync scroll between textarea and pre
const editorRef = ref<HTMLTextAreaElement | null>(null);
const highlightRef = ref<HTMLPreElement | null>(null);

const syncScroll = () => {
  if (editorRef.value && highlightRef.value) {
    highlightRef.value.scrollTop = editorRef.value.scrollTop;
    highlightRef.value.scrollLeft = editorRef.value.scrollLeft;
  }
};

const copyCode = async () => {
    try {
        await navigator.clipboard.writeText(codeContent.value);
        isCopied.value = true;
        setTimeout(() => {
            isCopied.value = false;
        }, 2000);
    } catch (err) {
        console.error('Failed to copy code');
    }
};

const runCode = async () => {
  if (!props.apiKey) {
    output.value = '❌ Error: No API key available. Please create an app first.';
    return;
  }

  isRunning.value = true;
  output.value = '⏳ Executing code...\n';

  try {
    // Get the current code from the editor
    const code = codeContent.value;
    
    // Parse the code to extract payment parameters
    let amount = 1000;
    let phone = '255712345678';
    let provider = null;
    let reference = `REF${Date.now()}`;
    
    // Extract amount
    const amountMatch = code.match(/(?:amount|setAmount|'amount' =>)\s*[:=>( \t]*(\d+)/i);
    if (amountMatch && amountMatch[1]) amount = parseInt(amountMatch[1]);
    
    // Extract phone
    const phoneMatch = code.match(/(?:phone|setPhone|'phone' =>)\s*[:=>( \t]*['"](\+?\d+)['"]/i);
    if (phoneMatch && phoneMatch[1]) phone = phoneMatch[1].replace('+', '');
    
    // Extract provider
    const providerMatch = code.match(/(?:provider|setProvider)\s*[[:=>( \t]*['"]([^'"]+)['"]/i);
    if (providerMatch && providerMatch[1]) provider = providerMatch[1];
    
    // Extract reference - BE SMART: if it looks dynamic (has +, Date.now, etc.) ignore and generate new
    const referenceMatch = code.match(/(?:reference|setReference)\s*[[:=>( \t]*['"]([^'"]+)['"](.*)/i);
    if (referenceMatch && referenceMatch[1]) {
      const value = referenceMatch[1];
      const remainder = referenceMatch[2] || '';
      
      // If there's code after the string literal (like + Date.now()) OR it's a known dynamic placeholder
      if (remainder.includes('+') || remainder.includes('$') || remainder.includes('{') || 
          remainder.includes('Date.now') || remainder.includes('time') || value.includes('Date.now') || value.includes('{')) {
        // Fallback to generated reference
      } else {
        reference = value;
      }
    }
    
    // Safety: Truncate reference to 20 chars (ClickPesa limit)
    reference = reference.substring(0, 20);
    
    // Extract appId (UmojaPay API Key) or Client ID from code
    let authApiKey = props.apiKey;
    let authApiSecret = props.apiSecret;
    const appIdMatch = code.match(/(?:appId|app_id|'appId' =>|client-id)\s*[[:=>( \t]*['"]([^'"]+)['"]/i);
    const secretMatch = code.match(/(?:appSecret|app_secret|'appSecret' =>|api-key)\s*[[:=>( \t]*['"]([^'"]+)['"]/i);
    
    // In Sandbox mode, the appId/Secret in the code ARE the UmojaPay credentials
    if (!env.isLive) {
      if (appIdMatch && appIdMatch[1] && appIdMatch[1] !== 'YOUR_UMOJA_ID') {
        authApiKey = appIdMatch[1];
      }
      if (secretMatch && secretMatch[1] && secretMatch[1] !== 'YOUR_UMOJA_SECRET') {
        authApiSecret = secretMatch[1];
      }
    }

    // Execute the payment request with parsed values
    const payload: any = {
      amount,
      phone,
      provider,
      reference
    };

    // If in live mode, attach the real ClickPesa credentials stored in the browser
    if (env.isLive) {
      // In Live mode, we might also want to extract Client ID from code if edited
      let liveClientId = localStorage.getItem('cp_client_id') || '';
      let liveApiKey = localStorage.getItem('cp_api_key') || '';
      
      if (appIdMatch && appIdMatch[1] && appIdMatch[1] !== 'YOUR_CLICKPESA_CLIENT_ID') {
        liveClientId = appIdMatch[1];
      }
      
      if (secretMatch && secretMatch[1] && secretMatch[1] !== 'YOUR_CLICKPESA_API_KEY') {
        liveApiKey = secretMatch[1];
      }

      payload.live_credentials = {
        gateway: 'clickpesa',
        apiKey: liveClientId,
        apiSecret: liveApiKey,
        environment: 'production'
      };
    }

    const response = await axios.post('/api/payment', payload, {
      headers: {
        'Authorization': `Bearer ${authApiKey}`,
        'X-API-Secret': authApiSecret
      }
    });

    const mode = env.isLive ? '🔴 LIVE' : '🔵 SANDBOX';
    output.value = `✅ Code executed successfully!\n\n${mode} Mode - USSD Push initiated:\n${JSON.stringify(response.data, null, 2)}\n\n💡 ${env.isLive ? 'Real money transaction! Check the customer phone for USSD prompt.' : 'Simulated transaction. Check your phone for the USSD prompt!'}`;
  } catch (error: any) {
    output.value = `❌ Execution failed:\n${error.response?.data?.error || error.message}`;
  } finally {
    isRunning.value = false;
  }
};
</script>

<template>
  <div class="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-2xl shadow-slate-200/50 h-full flex flex-col">
    <!-- Header -->
    <div class="px-8 py-6 border-b border-slate-100 bg-slate-50/50 backdrop-blur-md">
      <h3 class="text-xl font-black tracking-tight text-slate-900 flex items-center space-x-2">
        <span>💻</span>
        <span>Multi-Language Integration</span>
      </h3>
      <p class="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-1">
        Test payments in your preferred language
      </p>
    </div>

    <!-- Language Tabs -->
    <div class="px-8 py-4 border-b border-slate-100 bg-slate-50/30 flex items-center space-x-2 overflow-x-auto no-scrollbar">
      <button
        v-for="lang in languages"
        :key="lang.id"
        @click="activeTab = lang.id"
        class="px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all border whitespace-nowrap shadow-sm"
        :class="activeTab === lang.id 
          ? 'bg-emerald-600 text-white border-emerald-500/20 shadow-lg shadow-emerald-500/20' 
          : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'">
        <span class="mr-2">{{ lang.icon }}</span>
        {{ lang.name }}
      </button>
    </div>

    <!-- Code Editor -->
    <div class="p-6 bg-white flex-1 flex flex-col min-h-[500px]">
      <div class="relative group/editor h-[500px] overflow-hidden rounded-[2.5rem] border border-slate-200 shadow-2xl bg-[#0d0d12] flex-1">
        <!-- Floating Toolbar -->
        <div class="absolute top-6 right-6 z-20 flex items-center bg-slate-900/90 backdrop-blur-xl rounded-[1.5rem] p-2.5 border border-white/10 shadow-2xl">
          <!-- Copy Button -->
          <button
            @click="copyCode"
            class="p-2.5 px-5 rounded-xl transition-all relative group/copy active:scale-95 flex items-center space-x-2"
            :class="isCopied ? 'text-emerald-400 bg-emerald-500/20' : 'text-slate-400 hover:text-white hover:bg-white/10'"
          >
            <svg v-if="isCopied" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>
            <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
            <span class="text-[10px] font-black uppercase tracking-widest">{{ isCopied ? 'Copied' : 'Copy' }}</span>
          </button>

          <div class="w-px h-5 bg-white/10 mx-1"></div>

          <!-- Run Button -->
          <button
            @click="runCode"
            :disabled="isRunning"
            class="p-2.5 px-5 rounded-xl transition-all relative group/run active:scale-95 flex items-center space-x-2 min-w-[5.5rem] justify-center"
            :class="isRunning ? 'text-blue-400' : 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 hover:text-emerald-300'"
          >
            <svg v-if="isRunning" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path></svg>
            <span class="text-[10px] font-black uppercase tracking-widest">{{ isRunning ? 'Wait' : 'Run' }}</span>
          </button>
        </div>
        <pre
          ref="highlightRef"
          class="absolute inset-0 w-full h-full p-8 m-0 font-mono text-sm leading-relaxed whitespace-pre overflow-hidden pointer-events-none z-0 hl-theme"
          v-html="highlightedCode"
        ></pre>

        <!-- Editing Layer -->
        <textarea
          ref="editorRef"
          v-model="codeContent"
          @input="() => { parseAndSync(); syncScroll(); }"
          @scroll="syncScroll"
          class="absolute inset-0 w-full h-full bg-transparent text-transparent caret-white font-mono text-sm p-8 leading-relaxed focus:outline-none resize-none z-10 transition-all"
          spellcheck="false"
        ></textarea>
        
      </div>

      <!-- Output Console -->
      <div v-if="output" class="mt-4 bg-[#0d0d12] border border-slate-800 rounded-[1.5rem] p-6 font-mono text-[11px] text-slate-300 whitespace-pre-wrap max-h-48 overflow-y-auto shadow-inner custom-scrollbar">
        {{ output }}
      </div>
    </div>

    <!-- Info Footer -->
    <div class="px-8 py-3 bg-slate-50/50 border-t border-slate-100">
      <div class="flex items-center space-x-2 text-[8px]">
        <svg class="w-3 h-3 text-emerald-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <p class="leading-none text-slate-400 font-bold uppercase tracking-[0.15em]">
          <span class="text-slate-600">Pro Tip:</span> Edit parameters in the code. Run to test real-time USSD flow.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Code Editor Scrolling */
textarea::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
textarea::-webkit-scrollbar-track {
  background: transparent;
}
textarea::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}
textarea::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* Syntax Highlighting Colors - Pro Dark Theme */
.hl-theme {
    color: #a9b1d6; /* Default text */
}

:deep(.hl-keyword) { color: #bb9af7; font-weight: 600; }  /* Purple */
:deep(.hl-string) { color: #9ece6a; }                    /* Green */
:deep(.hl-number) { color: #ff9e64; }                    /* Orange */
:deep(.hl-comment) { color: #565f89; font-style: italic; } /* Muted Blue/Gray */
:deep(.hl-function) { color: #7aa2f7; }                  /* Blue */
:deep(.hl-symbol) { color: #89ddff; }                    /* Cyan/Teal */

/* Ensure font alignment between pre and textarea */
textarea, pre {
  font-family: 'JetBrains Mono', 'Fira Code', 'Courier New', monospace !important;
  font-size: 13px !important;
  line-height: 1.6 !important;
  tab-size: 4;
  word-spacing: normal !important;
  letter-spacing: normal !important;
}

/* Caret Styling and Visibility */
textarea {
    caret-color: #f8f8f2 !important;
    -webkit-text-fill-color: transparent !important;
    background: transparent !important;
    border: none !important;
}

textarea:focus {
    background: transparent !important;
    outline: none !important;
    border: none !important;
    box-shadow: none !important;
}

pre {
    pointer-events: none;
    user-select: none;
    background: transparent !important;
}
</style>
