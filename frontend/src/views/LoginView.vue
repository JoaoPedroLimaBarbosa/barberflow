<!-- src/views/LoginView.vue -->
<!-- Tela de login e registro — dark mode premium com dourado -->

<template>
  <div class="login-page">
    <!-- Fundo decorativo -->
    <div class="login-bg">
      <div class="bg-orb orb-1" />
      <div class="bg-orb orb-2" />
      <div class="bg-grid" />
    </div>

    <!-- Card central -->
    <div class="login-card">
      <!-- Logo -->
      <div class="login-logo">
        <div class="logo-icon-wrap">✂</div>
        <h1 class="login-brand">Barber<span class="gold">Flow</span></h1>
        <p class="login-tagline">Sistema Premium de Agendamento</p>
      </div>

      <!-- Tabs Login / Cadastro -->
      <div class="login-tabs">
        <button
          class="tab-btn"
          :class="{ active: mode === 'login' }"
          @click="mode = 'login'"
        >Entrar</button>
        <button
          class="tab-btn"
          :class="{ active: mode === 'register' }"
          @click="mode = 'register'"
        >Cadastrar</button>
      </div>

      <!-- ── FORMULÁRIO DE LOGIN ── -->
      <form v-if="mode === 'login'" @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label class="form-label">E-mail</label>
          <input
            v-model="loginForm.email"
            type="email"
            class="form-input"
            :class="{ error: errors.email }"
            placeholder="seu@email.com"
            autocomplete="email"
          />
          <span v-if="errors.email" class="form-error-msg">{{ errors.email }}</span>
        </div>

        <div class="form-group">
          <label class="form-label">Senha</label>
          <div class="input-wrapper">
            <input
              v-model="loginForm.password"
              :type="showPassword ? 'text' : 'password'"
              class="form-input"
              :class="{ error: errors.password }"
              placeholder="••••••••"
              autocomplete="current-password"
            />
            <button type="button" class="toggle-pw" @click="showPassword = !showPassword">
              {{ showPassword ? '🙈' : '👁' }}
            </button>
          </div>
          <span v-if="errors.password" class="form-error-msg">{{ errors.password }}</span>
        </div>

        <button type="submit" class="btn btn-primary btn-full" :disabled="authStore.loading">
          <span v-if="authStore.loading" class="spinner" />
          <span v-else>Entrar na plataforma</span>
        </button>

        <!-- Login rápido (demo) -->
        <div class="demo-logins">
          <p class="demo-label">Acesso rápido (demo):</p>
          <div class="demo-btns">
            <button type="button" class="demo-btn" @click="fillDemo('admin')">
              ⚡ Admin
            </button>
            <button type="button" class="demo-btn" @click="fillDemo('cliente')">
              👤 Cliente
            </button>
          </div>
        </div>
      </form>

      <!-- ── FORMULÁRIO DE CADASTRO ── -->
      <form v-else @submit.prevent="handleRegister" class="login-form">
        <div class="form-group">
          <label class="form-label">Nome completo</label>
          <input
            v-model="registerForm.name"
            type="text"
            class="form-input"
            :class="{ error: errors.name }"
            placeholder="João da Silva"
          />
          <span v-if="errors.name" class="form-error-msg">{{ errors.name }}</span>
        </div>

        <div class="form-group">
          <label class="form-label">E-mail</label>
          <input
            v-model="registerForm.email"
            type="email"
            class="form-input"
            :class="{ error: errors.email }"
            placeholder="seu@email.com"
          />
          <span v-if="errors.email" class="form-error-msg">{{ errors.email }}</span>
        </div>

        <div class="form-group">
          <label class="form-label">Senha</label>
          <div class="input-wrapper">
            <input
              v-model="registerForm.password"
              :type="showPassword ? 'text' : 'password'"
              class="form-input"
              :class="{ error: errors.password }"
              placeholder="Mínimo 6 caracteres"
            />
            <button type="button" class="toggle-pw" @click="showPassword = !showPassword">
              {{ showPassword ? '🙈' : '👁' }}
            </button>
          </div>
          <span v-if="errors.password" class="form-error-msg">{{ errors.password }}</span>
        </div>

        <div class="form-group">
          <label class="form-label">Telefone</label>
           <input
            v-model="registerForm.phone"
            type="tel"
            class="form-input"
            placeholder="(85) 99999-9999"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Tipo de conta</label>
          <select v-model="registerForm.role" class="form-select">
            <option value="cliente">Cliente</option>
            <option value="admin">Administrador</option>
          </select>
        </div>

        <button type="submit" class="btn btn-primary btn-full" :disabled="authStore.loading">
          <span v-if="authStore.loading" class="spinner" />
          <span v-else>Criar conta</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const router = useRouter()

const mode = ref('login')
const showPassword = ref(false)
const errors = reactive({})

const loginForm = reactive({ email: '', password: '' })
const registerForm = reactive({ name: '', email: '', password: '', role: 'cliente', phone: '' })

// Limpa erros ao trocar campo
const clearError = (field) => { delete errors[field] }

// Preenche dados de demo
const fillDemo = (role) => {
  if (role === 'admin') {
    loginForm.email = 'admin@barberflow.com'
    loginForm.password = '123456'
  } else {
    loginForm.email = 'cliente@barberflow.com'
    loginForm.password = '123456'
  }
}

// Validação de login
const validateLogin = () => {
  Object.keys(errors).forEach(k => delete errors[k])
  if (!loginForm.email) errors.email = 'E-mail obrigatório'
  else if (!/\S+@\S+\.\S+/.test(loginForm.email)) errors.email = 'E-mail inválido'
  if (!loginForm.password) errors.password = 'Senha obrigatória'
  return Object.keys(errors).length === 0
}

// Validação de cadastro
const validateRegister = () => {
  Object.keys(errors).forEach(k => delete errors[k])
  if (!registerForm.name.trim()) errors.name = 'Nome obrigatório'
  if (!registerForm.email) errors.email = 'E-mail obrigatório'
  else if (!/\S+@\S+\.\S+/.test(registerForm.email)) errors.email = 'E-mail inválido'
  if (!registerForm.password) errors.password = 'Senha obrigatória'
  else if (registerForm.password.length < 6) errors.password = 'Mínimo 6 caracteres'
  return Object.keys(errors).length === 0
}

// Submete login
const handleLogin = async () => {
  if (!validateLogin()) return
  const result = await authStore.login(loginForm.email, loginForm.password)
  if (result.success) {
    router.push(result.role === 'admin' ? '/dashboard' : '/appointments')
  }
}

// Submete cadastro
const handleRegister = async () => {
  if (!validateRegister()) return
  const result = await authStore.register(
  registerForm.name, registerForm.email,
  registerForm.password, registerForm.role, registerForm.phone
)
  if (result.success) {
    router.push(result.role === 'admin' ? '/dashboard' : '/appointments')
  }
}
</script>

<style scoped>
/* ── Página ── */
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg);
  padding: 24px;
  position: relative;
  overflow: hidden;
}

/* ── Fundo decorativo ── */
.login-bg { position: absolute; inset: 0; pointer-events: none; }

.bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.12;
}
.orb-1 {
  width: 500px; height: 500px;
  background: var(--color-gold);
  top: -200px; right: -100px;
}
.orb-2 {
  width: 400px; height: 400px;
  background: var(--color-gold-dark);
  bottom: -150px; left: -100px;
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(var(--color-border) 1px, transparent 1px),
    linear-gradient(90deg, var(--color-border) 1px, transparent 1px);
  background-size: 40px 40px;
  opacity: 0.3;
}

/* ── Card ── */
.login-card {
  width: 100%;
  max-width: 420px;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border-light);
  border-radius: var(--border-radius-lg);
  padding: 40px 36px;
  box-shadow: var(--shadow-lg), var(--shadow-gold);
  position: relative;
  z-index: 1;
  animation: slideUp 0.35s ease;
}

/* ── Logo ── */
.login-logo {
  text-align: center;
  margin-bottom: 28px;
}

.logo-icon-wrap {
  font-size: 2.5rem;
  color: var(--color-gold);
  margin-bottom: 8px;
  display: block;
}

.login-brand {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  margin-bottom: 4px;
}

.gold { color: var(--color-gold); }

.login-tagline {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

/* ── Tabs ── */
.login-tabs {
  display: flex;
  background: var(--color-bg-elevated);
  border-radius: var(--border-radius-sm);
  padding: 4px;
  margin-bottom: 28px;
  gap: 4px;
}

.tab-btn {
  flex: 1;
  padding: 8px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 500;
  cursor: pointer;
  font-family: var(--font-family);
  transition: all var(--transition);
}

.tab-btn.active {
  background: var(--color-gold);
  color: #0a0a0a;
  font-weight: 600;
}

/* ── Formulário ── */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.input-wrapper {
  position: relative;
}

.input-wrapper .form-input {
  padding-right: 44px;
}

.toggle-pw {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  opacity: 0.6;
  transition: opacity var(--transition);
}
.toggle-pw:hover { opacity: 1; }

.btn-full { width: 100%; justify-content: center; padding: 12px; }

/* ── Demo logins ── */
.demo-logins {
  border-top: 1px solid var(--color-border);
  padding-top: 16px;
}

.demo-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-subtle);
  text-align: center;
  margin-bottom: 10px;
}

.demo-btns {
  display: flex;
  gap: 8px;
}

.demo-btn {
  flex: 1;
  padding: 8px;
  border-radius: var(--border-radius-sm);
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border-light);
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  font-weight: 500;
  cursor: pointer;
  font-family: var(--font-family);
  transition: all var(--transition);
}

.demo-btn:hover {
  border-color: var(--color-gold);
  color: var(--color-gold);
}

@media (max-width: 480px) {
  .login-card { padding: 28px 20px; }
}
</style>