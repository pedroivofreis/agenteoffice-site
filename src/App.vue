<script setup>
import SiteNav from './sections/SiteNav.vue'
import HeroSection from './sections/HeroSection.vue'
import ProductPeek from './sections/ProductPeek.vue'
import TrySection from './sections/TrySection.vue'
import SilenceSection from './sections/SilenceSection.vue'
import BeforeAfterSection from './sections/BeforeAfterSection.vue'
import CompassSection from './sections/CompassSection.vue'
import ChannelsSection from './sections/ChannelsSection.vue'
import RumbiosSection from './sections/RumbiosSection.vue'
import AssistantsSection from './sections/AssistantsSection.vue'
import AiSection from './sections/AiSection.vue'
import FinanceSection from './sections/FinanceSection.vue'
import ProposalSection from './sections/ProposalSection.vue'
import PlansSection from './sections/PlansSection.vue'
import FaqSection from './sections/FaqSection.vue'
import ContactSection from './sections/ContactSection.vue'
import SiteFooter from './sections/SiteFooter.vue'
import SignupModal from './signup/SignupModal.vue'
import CheckoutModal from './checkout/CheckoutModal.vue'
import TrialFlow from './trial/TrialFlow.vue'
import { onMounted } from 'vue'
import { checkout, closeAll, openSignup, signupOpen, trial } from './lib/funnel.js'

onMounted(() => {
  const url = new URL(window.location.href)
  if (!url.searchParams.has('comecar')) return
  url.searchParams.delete('comecar')
  window.history.replaceState(null, '', url.pathname + url.search + url.hash)
  openSignup()
})

const trialKey = (inicio) => (typeof inicio.valor === 'string' ? inicio.valor : `${inicio.valor.name}-${inicio.valor.lastModified}`)
</script>

<template>
  <SiteNav />
  <main>
    <HeroSection />
    <ProductPeek />
    <TrySection />
    <SilenceSection />
    <BeforeAfterSection />
    <CompassSection />
    <ChannelsSection />
    <RumbiosSection />
    <AssistantsSection />
    <AiSection />
    <FinanceSection />
    <ProposalSection />
    <PlansSection />
    <FaqSection />
    <ContactSection />
  </main>
  <SiteFooter />
  <SignupModal v-if="signupOpen" @fechar="closeAll" />
  <CheckoutModal
    v-if="checkout"
    :key="checkout.slug + checkout.periodicidade"
    :slug="checkout.slug"
    :periodicidade="checkout.periodicidade"
    @fechar="closeAll"
  />
  <TrialFlow v-if="trial" :key="trialKey(trial)" :inicio="trial" @fechar="closeAll" />
</template>
