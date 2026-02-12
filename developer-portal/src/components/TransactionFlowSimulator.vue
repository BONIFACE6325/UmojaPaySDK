<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue';

const props = defineProps<{
  mode?: 'sandbox' | 'production'
}>();

const isRunning = ref(false);
const currentStep = ref(0);
const statusMessage = ref('Click "Start Simulation" to begin');
const packets = ref<any[]>([]);

const getSteps = () => {
  const isSandbox = props.mode === 'sandbox';
  
  return [
    // Step 1: Merchant initiates payment
    { from: 'merchant', to: 'sdk', label: 'Payment Request', type: 'request', message: `📤 [Merchant] Requesting payment for 255XXXXXXXXX (1000 TZS)`, duration: 2000 },
    
    // Step 2: Provider Detection
    { from: 'sdk', to: 'sdk', label: '', type: 'wait', message: '🔍 [Provider Detection] Analyzing phone prefix → Auto-detecting provider...', duration: 1500 },
    
    // Step 3: SDK forwards to Gateway
    { 
      from: 'sdk', 
      to: 'gateway', 
      label: isSandbox ? 'Sandbox Mode' : 'Forward to Gateway', 
      type: 'request', 
      message: isSandbox 
        ? '🧪 [Sandbox] Simulation mode active. No credentials required.' 
        : '🔐 [Gateway] Live credentials detected. Initiating production flow...', 
      duration: 2200 
    },
    
    // Step 4: Gateway requests token from ClickPesa
    { from: 'gateway', to: 'clickpesa', label: 'Token Request', type: 'request', message: `🔑 [Step 1] Requesting ${isSandbox ? 'sandbox' : 'production'} token from ClickPesa...`, duration: 2500 },
    
    // Step 5: ClickPesa returns JWT token
    { from: 'clickpesa', to: 'gateway', label: 'JWT Token', type: 'response', message: '✅ [Token Response] JWT token received successfully', duration: 2000 },
    
    // Step 6: Sanitize reference
    { from: 'gateway', to: 'gateway', label: '', type: 'wait', message: '🏷️ [Gateway] Sanitizing transaction reference...', duration: 1200 },
    
    // Step 7: Gateway initiates USSD Push to ClickPesa
    { from: 'gateway', to: 'clickpesa', label: 'USSD Push', type: 'request', message: `📡 [Step 2] Initiating USSD Push ${isSandbox ? '(Simulation)' : 'to MNO Gateway'}...`, duration: 2500 },
    
    // Step 8: ClickPesa routes to MNO
    { from: 'clickpesa', to: 'mno', label: 'Route to MNO', type: 'request', message: '📞 [ClickPesa] Routing to Mobile Network Operator...', duration: 2500 },
    
    // Step 9: MNO sends USSD to customer
    { from: 'mno', to: 'customer', label: 'USSD Prompt', type: 'request', message: '📱 [MNO] Sending USSD prompt to customer phone...', duration: 2200 },
    
    // Step 10: Initial response - PROCESSING
    { from: 'clickpesa', to: 'gateway', label: 'Status: PROCESSING', type: 'response', message: '⏳ [USSD Response] Transaction initiated, Status: PROCESSING', duration: 2000 },
    
    // Step 11: Customer enters PIN
    { from: 'customer', to: 'customer', label: '', type: 'wait', message: '⏰ [Customer] Viewing USSD prompt on phone screen...', duration: 2000 },
    
    // Step 12: Customer confirms with PIN
    { from: 'customer', to: 'mno', label: 'PIN Entered', type: 'success', message: '✅ [Customer] PIN entered successfully!', duration: 2200 },
    
    // Step 13: MNO processes payment
    { from: 'mno', to: 'clickpesa', label: 'Payment Success', type: 'success', message: '💰 [MNO] Payment processed - Amount debited from account', duration: 2500 },
    
    // Step 14: ClickPesa sends success webhook to Gateway
    { from: 'clickpesa', to: 'gateway', label: 'Webhook', type: 'success', message: '🔔 [Webhook] Event: PAYMENT SUCCESS, Status: SETTLED', duration: 2500 },
    
    // Step 15: Signature verification
    { from: 'gateway', to: 'gateway', label: '', type: 'wait', message: '🔐 [Webhook] Verifying webhook signature...', duration: 1500 },
    
    // Step 16: Update transaction in database
    { from: 'gateway', to: 'gateway', label: '', type: 'wait', message: '💾 [Database] Updating transaction status: SUCCESS', duration: 1500 },
    
    // Step 17: Gateway sends callback to merchant
    { from: 'gateway', to: 'sdk', label: 'Callback', type: 'success', message: '📞 [Gateway] Sending success callback to merchant app...', duration: 2200 },
    
    // Step 18: Merchant receives success notification
    { from: 'sdk', to: 'merchant', label: 'Success', type: 'success', message: '🎉 [Merchant] Payment confirmed! Transaction complete', duration: 2000 }
  ];
};

const steps = ref(getSteps());

const nodePositions = {
  merchant: { x: 60, y: 60 },
  sdk: { x: 260, y: 60 },
  gateway: { x: 460, y: 60 },
  clickpesa: { x: 660, y: 60 },
  mno: { x: 860, y: 60 },
  customer: { x: 860, y: 260 }
};

let timeouts: number[] = [];

const resetSimulation = () => {
  timeouts.forEach(t => clearTimeout(t));
  timeouts = [];
  packets.value = [];
  currentStep.value = 0;
  isRunning.value = false;
  statusMessage.value = 'Click "Start Simulation" to begin';
};

watch(() => props.mode, () => {
  resetSimulation();
  steps.value = getSteps();
});

const startSimulation = async () => {
  if (isRunning.value) return;
  isRunning.value = true;
  packets.value = [];
  currentStep.value = 0;

  for (let i = 0; i < steps.value.length; i++) {
    const step = steps.value[i]!;
    currentStep.value = i;
    statusMessage.value = step.message;
    
    if (step.type !== 'wait') {
      const packet = {
        id: i,
        from: nodePositions[step.from as keyof typeof nodePositions],
        to: nodePositions[step.to as keyof typeof nodePositions],
        label: step.label,
        type: step.type,
        active: true
      };
      packets.value.push(packet);
      
      await new Promise(resolve => {
        const timeout = window.setTimeout(() => {
          packets.value = packets.value.filter(p => p.id !== i);
          resolve(null);
        }, step.duration);
        timeouts.push(timeout);
      });
    } else {
      await new Promise(resolve => {
        const timeout = window.setTimeout(resolve, step.duration);
        timeouts.push(timeout);
      });
    }
    
    await new Promise(resolve => {
      const timeout = window.setTimeout(resolve, 800);
      timeouts.push(timeout);
    });
  }
  
  statusMessage.value = '🎊 Simulation Complete! Transaction SUCCESS - Payment confirmed';
  isRunning.value = false;
};


onUnmounted(() => {
  timeouts.forEach(t => clearTimeout(t));
});
</script>

<template>
  <div class="transaction-flow-simulator">
    <!-- Control Bar -->
    <div class="controls-bar">
      <button 
        v-if="!isRunning" 
        @click="startSimulation" 
        class="btn-start"
      >
        ▶ Start Simulation
      </button>
      <button 
        v-else
        class="btn-running" 
        disabled
      >
        ⏸ Running...
      </button>
      <button 
        @click="resetSimulation" 
        class="btn-reset"
        :disabled="isRunning"
      >
        🔄 Reset
      </button>
    </div>

    <!-- Simulator Canvas -->
    <div class="simulator-canvas">
      <!-- Nodes -->
      <div class="node" :style="{ left: nodePositions.merchant.x + 'px', top: nodePositions.merchant.y + 'px' }">
        <div class="node-box merchant">
          <div class="node-icon">🏪</div>
          <div class="node-title">Merchant App</div>
        </div>
        <div class="node-label">Your Application</div>
      </div>

      <div class="node" :style="{ left: nodePositions.sdk.x + 'px', top: nodePositions.sdk.y + 'px' }">
        <div class="node-box sdk">
          <div class="node-icon">📦</div>
          <div class="node-title">UmojaPay SDK</div>
        </div>
        <div class="node-label">JavaScript Library</div>
      </div>

      <div class="node" :style="{ left: nodePositions.gateway.x + 'px', top: nodePositions.gateway.y + 'px' }">
        <div class="node-box gateway">
          <div class="node-icon">⚙️</div>
          <div class="node-title">Gateway</div>
        </div>
        <div class="node-label">Platform Backend</div>
      </div>

      <div class="node" :style="{ left: nodePositions.clickpesa.x + 'px', top: nodePositions.clickpesa.y + 'px' }">
        <div class="node-box clickpesa">
          <div class="node-icon">🔗</div>
          <div class="node-title">ClickPesa</div>
        </div>
        <div class="node-label">Aggregator API</div>
      </div>

      <div class="node" :style="{ left: nodePositions.mno.x + 'px', top: nodePositions.mno.y + 'px' }">
        <div class="node-box mno">
          <div class="node-icon">📡</div>
          <div class="node-title">MNO Server</div>
        </div>
        <div class="node-label">Vodacom/Tigo/Airtel</div>
      </div>

      <div class="node" :style="{ left: nodePositions.customer.x + 'px', top: nodePositions.customer.y + 'px' }">
        <div class="node-box customer">
          <div class="node-icon">📱</div>
          <div class="node-title">Customer</div>
        </div>
        <div class="node-label">Mobile Phone</div>
      </div>

      <!-- Connection Lines -->
      <svg class="connection-lines" width="100%" height="100%">
        <!-- Horizontal lines -->
        <line x1="140" y1="85" x2="260" y2="85" stroke="#e2e8f0" stroke-width="2" />
        <line x1="340" y1="85" x2="460" y2="85" stroke="#e2e8f0" stroke-width="2" />
        <line x1="540" y1="85" x2="660" y2="85" stroke="#e2e8f0" stroke-width="2" />
        <line x1="740" y1="85" x2="860" y2="85" stroke="#e2e8f0" stroke-width="2" />
        <!-- Vertical line -->
        <line x1="885" y1="135" x2="885" y2="260" stroke="#e2e8f0" stroke-width="2" />
      </svg>

      <!-- Animated Packets -->
      <div 
        v-for="packet in packets" 
        :key="packet.id"
        class="packet"
        :class="packet.type"
        :style="{
          left: packet.from.x + 70 + 'px',
          top: packet.from.y + 'px',
          '--end-x': (packet.to.x + 70) + 'px',
          '--end-y': packet.to.y + 'px'
        }"
      >
        <div class="envelope" :class="packet.type">
          <div class="envelope-flap"></div>
        </div>
        <div class="packet-label" v-if="packet.label">{{ packet.label }}</div>
      </div>
    </div>

    <!-- Status Bar -->
    <div class="status-bar">
      <div class="status-message">{{ statusMessage }}</div>
      <div class="status-progress">
        <div class="progress-bar" :style="{ width: ((currentStep + 1) / steps.length * 100) + '%' }"></div>
      </div>
    </div>

    <!-- Legend -->
    <div class="legend">
      <div class="legend-item">
        <div class="legend-box request"></div>
        <span>Request</span>
      </div>
      <div class="legend-item">
        <div class="legend-box response"></div>
        <span>Response</span>
      </div>
      <div class="legend-item">
        <div class="legend-box success"></div>
        <span>Success</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.transaction-flow-simulator {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 24px;
  padding: 24px;
  border: 2px solid #e2e8f0;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05);
}

.controls-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  justify-content: center;
}

.btn-start, .btn-reset, .btn-running {
  padding: 12px 28px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 14px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.btn-start {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.btn-start:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
}

.btn-reset {
  background: #64748b;
  color: white;
}

.btn-reset:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-running {
  background: #f59e0b;
  color: white;
  cursor: not-allowed;
}

.simulator-canvas {
  position: relative;
  height: 400px;
  background: white;
  border-radius: 16px;
  border: 2px solid #e2e8f0;
  margin-bottom: 20px;
  overflow: hidden;
}

.connection-lines {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 1;
}

.node {
  position: absolute;
  z-index: 10;
  text-align: center;
}

.node-box {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 12px 16px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 120px;
  color: white;
  transition: all 0.3s ease;
}

.node-box:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.node-box.merchant { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); }
.node-box.sdk { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); }
.node-box.gateway { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
.node-box.clickpesa { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); }
.node-box.mno { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); }
.node-box.customer { background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); }

.node-icon {
  font-size: 24px;
  margin-bottom: 4px;
}

.node-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.node-label {
  margin-top: 8px;
  font-size: 10px;
  color: #64748b;
  font-weight: 600;
}

.packet {
  position: absolute;
  z-index: 100;
  animation: movePacket 1s linear forwards;
}

@keyframes movePacket {
  to {
    left: var(--end-x);
    top: var(--end-y);
  }
}

.envelope {
  width: 40px;
  height: 28px;
  border-radius: 4px;
  position: relative;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.envelope.request {
  background: #3b82f6;
}

.envelope.response {
  background: #f59e0b;
}

.envelope.success {
  background: #10b981;
}

.envelope-flap {
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  border-left: 20px solid transparent;
  border-right: 20px solid transparent;
  border-top: 14px solid rgba(0, 0, 0, 0.2);
}

.packet-label {
  position: absolute;
  top: -22px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.85);
  color: white;
  padding: 3px 8px;
  border-radius: 10px;
  font-size: 9px;
  white-space: nowrap;
  font-weight: 700;
}

.status-bar {
  background: rgba(0, 0, 0, 0.9);
  color: #10b981;
  padding: 16px;
  border-radius: 12px;
  font-family: 'Courier New', monospace;
  margin-bottom: 16px;
}

.status-message {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
  text-align: center;
}

.status-progress {
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #10b981 0%, #059669 100%);
  transition: width 0.3s ease;
}

.legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: #475569;
}

.legend-box {
  width: 24px;
  height: 16px;
  border-radius: 4px;
}

.legend-box.request { background: #3b82f6; }
.legend-box.response { background: #f59e0b; }
.legend-box.success { background: #10b981; }
</style>
