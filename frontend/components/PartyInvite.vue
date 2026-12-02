<script setup lang="ts">
import { motion } from '~/config/motion'
import { confettiSettings, inviteAnswers, type InviteAnswer } from '~/config/projects'
import { movePieces, throwPieces } from '~/lib/dither/confetti'
import { createRandom } from '~/lib/dither/random'
import { prefersReducedMotion } from '~/lib/motion/reducedMotion'

// The picture of Fuyf: the product is an invitation, so the picture is an invitation a visitor can answer. Nothing is
// sent anywhere; the answer only lives on this page.
const answer = ref<InviteAnswer>()
const confetti = ref<HTMLCanvasElement>()
let flying = 0

function stopConfetti() {
  window.clearInterval(flying)
  flying = 0
  const canvas = confetti.value
  canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
}

function throwConfetti() {
  const canvas = confetti.value
  const context = canvas?.getContext('2d')
  if (!canvas || !context || prefersReducedMotion()) return
  stopConfetti()
  const columns = canvas.width = Math.ceil(canvas.clientWidth / confettiSettings.cell)
  const rows = canvas.height = Math.ceil(canvas.clientHeight / confettiSettings.cell)
  const tokens = getComputedStyle(canvas)
  const tones = confettiSettings.tones.map(token => tokens.getPropertyValue(token).trim())
  const pieces = throwPieces(columns, rows, createRandom(Math.round(performance.now())))
  let step = 0
  flying = window.setInterval(() => {
    if (++step > confettiSettings.steps) return stopConfetti()
    movePieces(pieces)
    context.clearRect(0, 0, columns, rows)
    for (const piece of pieces) {
      context.fillStyle = tones[piece.tone] ?? ''
      context.fillRect(Math.round(piece.column), Math.round(piece.row), 1, 1)
    }
  }, motion.scenery.confetti / confettiSettings.steps)
}

function give(given: InviteAnswer) {
  answer.value = given
  if (given === 'yes') throwConfetti()
}

onBeforeUnmount(stopConfetti)
</script>

<template>
  <div class="party-invite">
    <div class="card" data-field-rooted="picture" data-cast="box">
      <div class="top">
        <small class="kicker">{{ $t('invite.kicker') }}</small>
        <strong class="party">{{ $t('invite.title') }}</strong>
        <span class="question">{{ $t('invite.question') }}</span>
      </div>
      <div class="details">
        <dl class="facts">
          <dt>{{ $t('invite.when_label') }}</dt>
          <dd>{{ $t('invite.when') }}</dd>
          <dt>{{ $t('invite.where_label') }}</dt>
          <dd>{{ $t('invite.where') }}</dd>
        </dl>
        <div class="answers" role="group" :aria-label="$t('invite.answers_label')">
          <PressButton v-for="choice in inviteAnswers" :key="choice" class="answer" :aria-pressed="answer === choice" @click="give(choice)">
            {{ $t(`invite.answer_${choice}`) }}
          </PressButton>
        </div>
        <p class="guests" role="status">{{ $t(answer ? `invite.guests_${answer}` : 'invite.guests') }}</p>
      </div>
    </div>
    <canvas ref="confetti" class="confetti" aria-hidden="true" />
  </div>
</template>

<style scoped>
.party-invite {
  position: relative;
  display: grid;
  place-items: center;
}

.card {
  position: relative;
  width: min(100%, var(--card-width));
  background: var(--slip);
}

/* The torn-off edge at the foot of the card. */
.card::after {
  content: '';
  position: absolute;
  top: 100%;
  right: 0;
  left: 0;
  height: var(--scallop-size);
  background: radial-gradient(circle at var(--scallop-size) 0, var(--slip) var(--scallop-size), transparent var(--scallop-size)) 0 0 / calc(var(--scallop-size) * 2) var(--scallop-size) repeat-x;
}

.top {
  padding: var(--space-5);
  background: repeating-linear-gradient(var(--stripe-angle), var(--accent) 0 var(--stripe-width), var(--accent-stripe) var(--stripe-width) calc(var(--stripe-width) * 2));
  color: var(--ink);
}

.kicker {
  font-size: var(--text-small);
  font-weight: var(--weight-label);
}

.party {
  display: block;
  margin-top: var(--space-1);
  font-family: var(--font-display);
  font-size: var(--text-title-project);
  font-weight: var(--weight-title);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-title);
  overflow-wrap: anywhere;
}

.question {
  display: block;
  margin-top: var(--space-1);
  font-size: var(--text-title-small);
  font-weight: var(--weight-strong);
}

/* Low plants come up along the foot of the card, in front of it: the room below the last line is theirs. */
.details {
  padding: var(--space-4) var(--space-5) calc(var(--space-6) * 2);
}

.facts {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--space-1) var(--space-3);
  margin: 0;
}

.facts dt {
  align-self: center;
  font-size: var(--text-small);
  font-weight: var(--weight-label);
  color: var(--soft);
}

.facts dd {
  margin: 0;
  font-weight: var(--weight-strong);
}

.answers {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-4);
}

.answer {
  min-height: var(--touch-target);
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-note);
}

.guests {
  min-height: var(--space-5);
  margin-top: var(--space-3);
  font-weight: var(--weight-label);
}

.confetti {
  position: absolute;
  inset: calc(var(--confetti-reach) * -1);
  width: calc(100% + var(--confetti-reach) * 2);
  height: calc(100% + var(--confetti-reach) * 2);
  image-rendering: pixelated;
  pointer-events: none;
}
</style>
