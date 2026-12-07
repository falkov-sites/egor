/* GLOBAL TIMER — timestamp-based countdown engine.
   No notification is ever derived from a setInterval counter. Every milestone
   is computed from the authoritative remaining time, so pauses, throttling,
   sleeping tabs and page reloads are handled correctly. */
(function (global) {
  'use strict';

  const PERIODIC_MS = 20 * 60 * 1000;
  const CHECKPOINTS_MS = [30 * 60 * 1000, 15 * 60 * 1000, 5 * 60 * 1000];
  const RED_ZONE_MS = 5 * 60 * 1000;
  const MIN_DURATION_MS = 60 * 1000;
  const MAX_DURATION_MS = 24 * 60 * 60 * 1000;
  const STORAGE_VERSION = 1;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function makeRunId() {
    return 'run_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  class TimerEngine {
    constructor(options) {
      const opts = options || {};
      this.durationMs = clamp(Number(opts.durationMs) || 60 * 60 * 1000, MIN_DURATION_MS, MAX_DURATION_MS);
      this.remainingMs = this.durationMs;
      this.status = 'idle';
      this.runId = '';
      this.runStartedAt = 0;
      this.remainingAtRunStart = this.remainingMs;
      this.fired = Object.create(null);
      this.redAlertFired = false;
      this.finalFired = false;
      this.callbacks = {
        tick: typeof opts.onTick === 'function' ? opts.onTick : function () {},
        event: typeof opts.onEvent === 'function' ? opts.onEvent : function () {},
        state: typeof opts.onState === 'function' ? opts.onState : function () {}
      };
    }

    isActive() {
      return this.status === 'running' || this.status === 'paused';
    }

    isRedZone(remainingMs) {
      const remaining = Number.isFinite(remainingMs) ? remainingMs : this.remainingMs;
      return remaining > 0 && remaining <= RED_ZONE_MS;
    }

    getRemaining(now) {
      if (this.status !== 'running') return Math.max(0, this.remainingMs);
      const elapsed = Math.max(0, (Number(now) || Date.now()) - this.runStartedAt);
      return Math.max(0, this.remainingAtRunStart - elapsed);
    }

    start(now) {
      const at = Number(now) || Date.now();
      if (this.status === 'running') return false;
      if (this.status === 'paused') return this.resume(at);
      if (this.status === 'finished' || this.remainingMs <= 0) this.clearRunState();
      if (!this.runId) this.runId = makeRunId();
      this.status = 'running';
      this.remainingAtRunStart = this.remainingMs;
      this.runStartedAt = at;
      this.callbacks.state();
      this.callbacks.tick(this.snapshot(at));
      this.tick(at);
      return true;
    }

    pause(now) {
      const at = Number(now) || Date.now();
      if (this.status !== 'running') return false;
      this.remainingMs = this.getRemaining(at);
      this.status = 'paused';
      this.runStartedAt = 0;
      this.remainingAtRunStart = this.remainingMs;
      this.callbacks.state();
      this.callbacks.tick(this.snapshot(at));
      return true;
    }

    resume(now) {
      const at = Number(now) || Date.now();
      if (this.status !== 'paused' || this.remainingMs <= 0) return false;
      this.status = 'running';
      this.remainingAtRunStart = this.remainingMs;
      this.runStartedAt = at;
      this.callbacks.state();
      this.callbacks.tick(this.snapshot(at));
      this.tick(at);
      return true;
    }

    reset(now) {
      const at = Number(now) || Date.now();
      this.clearRunState();
      this.status = 'idle';
      this.remainingMs = this.durationMs;
      this.callbacks.state();
      this.callbacks.tick(this.snapshot(at));
      return true;
    }

    setDuration(durationMs, now) {
      if (this.isActive()) return false;
      const at = Number(now) || Date.now();
      this.durationMs = clamp(Number(durationMs) || MIN_DURATION_MS, MIN_DURATION_MS, MAX_DURATION_MS);
      this.clearRunState();
      this.status = 'idle';
      this.remainingMs = this.durationMs;
      this.callbacks.state();
      this.callbacks.tick(this.snapshot(at));
      return true;
    }

    clearRunState() {
      this.fired = Object.create(null);
      this.redAlertFired = false;
      this.finalFired = false;
      this.runId = '';
      this.runStartedAt = 0;
      this.remainingAtRunStart = this.remainingMs;
    }

    tick(now) {
      if (this.status !== 'running') return;
      const at = Number(now) || Date.now();
      const remaining = this.getRemaining(at);
      this.remainingMs = remaining;

      if (remaining <= 0) {
        this.finish(at);
        return;
      }

      const elapsed = Math.max(0, this.durationMs - remaining);
      const event = this.collectDue(remaining, elapsed, at);
      this.callbacks.tick(this.snapshot(at));

      if (event) {
        this.callbacks.event(event);
        this.callbacks.state();
      }
    }

    finish(now) {
      if (this.status === 'finished') return;
      const at = Number(now) || Date.now();
      this.status = 'finished';
      this.remainingMs = 0;
      this.runStartedAt = 0;
      this.remainingAtRunStart = 0;
      this.callbacks.tick(this.snapshot(at));

      if (!this.finalFired) {
        this.finalFired = true;
        this.redAlertFired = true;
        this.callbacks.event({
          kind: 'final',
          remainingMs: 0,
          threshold: 0,
          milestone: 0,
          at
        });
      }
      this.callbacks.state();
    }

    collectDue(remainingMs, elapsedMs, at) {
      let periodic = 0;
      let checkpoint = 0;

      for (let milestone = PERIODIC_MS; milestone < this.durationMs; milestone += PERIODIC_MS) {
        const id = 'p' + milestone;
        if (this.fired[id] || elapsedMs < milestone) continue;
        this.fired[id] = true;
        if (milestone > periodic) periodic = milestone;
      }

      for (let index = 0; index < CHECKPOINTS_MS.length; index += 1) {
        const threshold = CHECKPOINTS_MS[index];
        if (this.durationMs <= threshold) continue;
        const id = 'c' + threshold;
        if (this.fired[id] || remainingMs > threshold) continue;
        this.fired[id] = true;
        if (!checkpoint || threshold < checkpoint) checkpoint = threshold;
      }

      const redDue = remainingMs <= RED_ZONE_MS && !this.redAlertFired;
      if (redDue) this.redAlertFired = true;

      if (redDue) {
        return { kind: 'red', remainingMs, threshold: RED_ZONE_MS, milestone: 0, at };
      }
      if (checkpoint) {
        // When the red alert is already sounding, its 5-minute checkpoint is
        // merged into the red alert: one message, one sound.
        if (remainingMs <= RED_ZONE_MS && checkpoint === RED_ZONE_MS) return null;
        return { kind: 'checkpoint', remainingMs, threshold: checkpoint, milestone: 0, at };
      }
      if (periodic) {
        return { kind: 'periodic', remainingMs, threshold: 0, milestone: periodic, at };
      }
      return null;
    }

    markPastSilently(remainingMs, elapsedMs) {
      for (let milestone = PERIODIC_MS; milestone < this.durationMs; milestone += PERIODIC_MS) {
        if (elapsedMs >= milestone) this.fired['p' + milestone] = true;
      }
      for (let index = 0; index < CHECKPOINTS_MS.length; index += 1) {
        const threshold = CHECKPOINTS_MS[index];
        if (this.durationMs > threshold && remainingMs <= threshold) {
          this.fired['c' + threshold] = true;
        }
      }
    }

    snapshot(now) {
      const at = Number(now) || Date.now();
      const remainingMs = this.getRemaining(at);
      return {
        status: this.status,
        durationMs: this.durationMs,
        remainingMs,
        elapsedMs: Math.max(0, this.durationMs - remainingMs),
        redZone: remainingMs > 0 && remainingMs <= RED_ZONE_MS,
        at
      };
    }

    serialize(now) {
      const at = Number(now) || Date.now();
      const fired = {};
      Object.keys(this.fired).forEach((key) => {
        if (this.fired[key]) fired[key] = true;
      });
      return {
        version: STORAGE_VERSION,
        durationMs: this.durationMs,
        remainingMs: this.getRemaining(at),
        status: this.status,
        runId: this.runId,
        runStartedAt: this.runStartedAt,
        remainingAtRunStart: this.remainingAtRunStart,
        fired,
        redAlertFired: this.redAlertFired,
        finalFired: this.finalFired
      };
    }

    restore(data, now) {
      const at = Number(now) || Date.now();
      const source = data && typeof data === 'object' ? data : {};
      const duration = Number(source.durationMs);
      this.durationMs = clamp(
        Number.isFinite(duration) && duration > 0 ? duration : 60 * 60 * 1000,
        MIN_DURATION_MS,
        MAX_DURATION_MS
      );

      this.fired = Object.create(null);
      if (source.fired && typeof source.fired === 'object') {
        Object.keys(source.fired).forEach((key) => {
          if (source.fired[key]) this.fired[key] = true;
        });
      }
      this.redAlertFired = Boolean(source.redAlertFired);
      this.finalFired = Boolean(source.finalFired);
      this.runId = typeof source.runId === 'string' ? source.runId : '';
      this.runStartedAt = Number(source.runStartedAt) || 0;
      this.remainingAtRunStart = Number(source.remainingAtRunStart);

      const status = ['idle', 'running', 'paused', 'finished'].includes(source.status)
        ? source.status
        : 'idle';

      if (status === 'running') {
        if (!this.runStartedAt || !Number.isFinite(this.remainingAtRunStart)) {
          this.runStartedAt = at;
          this.remainingAtRunStart = clamp(
            Number(source.remainingMs) || this.durationMs,
            0,
            this.durationMs
          );
        }
        this.status = 'running';
        this.remainingMs = this.getRemaining(at);
        if (this.remainingMs <= 0) {
          this.status = 'finished';
          this.remainingMs = 0;
          this.finalFired = true;
          this.redAlertFired = true;
        } else {
          this.markPastSilently(this.remainingMs, this.durationMs - this.remainingMs);
        }
      } else if (status === 'paused') {
        this.remainingMs = clamp(Number(source.remainingMs) || 0, 0, this.durationMs);
        if (this.remainingMs <= 0) {
          this.status = 'finished';
          this.remainingMs = 0;
          this.finalFired = true;
          this.redAlertFired = true;
        } else {
          this.status = 'paused';
          this.markPastSilently(this.remainingMs, this.durationMs - this.remainingMs);
        }
      } else if (status === 'finished') {
        this.status = 'finished';
        this.remainingMs = 0;
        this.finalFired = true;
        this.redAlertFired = true;
      } else {
        this.status = 'idle';
        this.remainingMs = this.durationMs;
      }

      this.callbacks.state();
      this.callbacks.tick(this.snapshot(at));
      return true;
    }

    nextNotification(now) {
      const at = Number(now) || Date.now();
      const remaining = this.getRemaining(at);
      if (this.status !== 'running' || remaining <= 0) return null;
      const elapsed = Math.max(0, this.durationMs - remaining);
      let best = { kind: 'final', inMs: remaining, threshold: 0, milestone: 0 };

      for (let milestone = PERIODIC_MS; milestone < this.durationMs; milestone += PERIODIC_MS) {
        if (!this.fired['p' + milestone] && milestone > elapsed) {
          best = this.earlier(best, {
            kind: 'periodic',
            inMs: milestone - elapsed,
            threshold: 0,
            milestone
          });
          break;
        }
      }

      for (let index = 0; index < CHECKPOINTS_MS.length; index += 1) {
        const threshold = CHECKPOINTS_MS[index];
        if (this.durationMs > threshold && !this.fired['c' + threshold] && remaining > threshold) {
          best = this.earlier(best, {
            kind: 'checkpoint',
            inMs: remaining - threshold,
            threshold,
            milestone: 0
          });
        }
      }

      if (remaining > RED_ZONE_MS) {
        best = this.earlier(best, {
          kind: 'red',
          inMs: remaining - RED_ZONE_MS,
          threshold: RED_ZONE_MS,
          milestone: 0
        });
      }

      return best;
    }

    earlier(current, candidate) {
      if (!current) return candidate;
      if (candidate.inMs < current.inMs) return candidate;
      if (candidate.inMs === current.inMs) {
        const priority = { red: 0, checkpoint: 1, periodic: 2, final: 3 };
        return (priority[candidate.kind] || 9) < (priority[current.kind] || 9) ? candidate : current;
      }
      return current;
    }
  }

  TimerEngine.PERIODIC_MS = PERIODIC_MS;
  TimerEngine.CHECKPOINTS_MS = CHECKPOINTS_MS;
  TimerEngine.RED_ZONE_MS = RED_ZONE_MS;
  TimerEngine.MIN_DURATION_MS = MIN_DURATION_MS;
  TimerEngine.MAX_DURATION_MS = MAX_DURATION_MS;

  global.TimerEngine = TimerEngine;
})(window);
