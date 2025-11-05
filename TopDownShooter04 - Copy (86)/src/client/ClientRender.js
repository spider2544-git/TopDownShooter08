// Client Render Module - Extracted from GameLoop.js Phase 5
// Contains all rendering/drawing logic
// Multiplayer-only game - no single-player fallbacks

// Draw loot notification as UI overlay
function drawLootNotification(ctx, player, camera) {
	if (!player || player.lootNotificationTimer <= 0 || !player.lootNotificationText) return;
	
	const screenX = player.x - camera.x;
	const screenY = player.y - camera.y;
	const textY = screenY - (player.radius || 26) - 70;
	
	ctx.save();
	
	// Animation timing
	const elapsed = player.lootNotificationStartTime ? (Date.now() - player.lootNotificationStartTime) / 1000 : 0;
	
	// Fade out in last 0.3 seconds
	let alpha = 1.0;
	if (player.lootNotificationTimer < 0.3) {
		alpha = player.lootNotificationTimer / 0.3;
	}
	
	// Arrow animation - faster, snappier bounce
	let arrowScale = 1.0;
	if (elapsed < 0.12) {
		const t = elapsed / 0.12;
		arrowScale = 0.3 + (1.2 - 0.3) * Player.easeOutElastic(t);
	} else if (elapsed < 0.22) {
		const t = (elapsed - 0.12) / 0.1;
		arrowScale = 1.2 - 0.2 * t;
	}
	
	// Text animation - slightly delayed, smoother bounce
	let textScale = 1.0;
	const textDelay = 0.05; // 50ms delay
	const textElapsed = Math.max(0, elapsed - textDelay);
	if (textElapsed < 0.18) {
		const t = textElapsed / 0.18;
		textScale = 0.5 + (1.15 - 0.5) * Player.easeOutElastic(t);
	} else if (textElapsed < 0.28) {
		const t = (textElapsed - 0.18) / 0.1;
		textScale = 1.15 - 0.15 * t;
	}
	
	// Colors based on up/down
	const isUp = player.lootNotificationType === 'up';
	const mainColor = isUp ? '#00ff66' : '#ff4444';
	const glowColor = isUp ? 'rgba(0, 255, 102, ' : 'rgba(255, 68, 68, ';
	const arrowDirection = isUp ? -1 : 1; // -1 for up, 1 for down
	
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	
	// Subtle background glow (much reduced opacity) - uses text scale
	const gradient = ctx.createRadialGradient(screenX, textY, 0, screenX, textY, 60);
	gradient.addColorStop(0, glowColor + (0.15 * alpha) + ')');
	gradient.addColorStop(0.5, glowColor + (0.08 * alpha) + ')');
	gradient.addColorStop(1, glowColor + '0)');
	ctx.fillStyle = gradient;
	ctx.beginPath();
	ctx.arc(screenX, textY, 60 * textScale, 0, Math.PI * 2);
	ctx.fill();
	
	// Measure text to position arrow to the left
	const prefix = isUp ? '+' : '-';
	const displayText = `${prefix}${player.lootNotificationText}`;
	ctx.font = `bold ${Math.floor(18 * textScale)}px Arial`;
	const textWidth = ctx.measureText(displayText).width;
	
	// Arrow positioned to the left of text (uses arrow scale)
	const arrowSize = 27 * arrowScale; // Independent scale for arrow
	const arrowX = screenX - textWidth / 2 - 27 * 0.75; // Use base size for positioning
	const arrowY = textY - arrowSize * 0.1 - 9; // Shifted up to align with text center
	
	// Arrow shadow
	ctx.globalAlpha = alpha * 0.5;
	ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
	ctx.beginPath();
	// Arrow pointing up/down with better proportions
	if (arrowDirection === -1) { // Up arrow
		// Triangle tip (more stout)
		ctx.moveTo(arrowX + 2, arrowY + 2 - arrowSize * 0.6); // tip
		ctx.lineTo(arrowX - arrowSize * 0.5 + 2, arrowY + 2); // left of triangle
		ctx.lineTo(arrowX - arrowSize * 0.25 + 2, arrowY + 2); // inner left
		// Shaft (longer)
		ctx.lineTo(arrowX - arrowSize * 0.25 + 2, arrowY + 2 + arrowSize * 0.8);
		ctx.lineTo(arrowX + arrowSize * 0.25 + 2, arrowY + 2 + arrowSize * 0.8);
		// Right side
		ctx.lineTo(arrowX + arrowSize * 0.25 + 2, arrowY + 2);
		ctx.lineTo(arrowX + arrowSize * 0.5 + 2, arrowY + 2);
	} else { // Down arrow
		ctx.moveTo(arrowX + 2, arrowY + 2 + arrowSize * 0.6); // tip
		ctx.lineTo(arrowX - arrowSize * 0.5 + 2, arrowY + 2);
		ctx.lineTo(arrowX - arrowSize * 0.25 + 2, arrowY + 2);
		ctx.lineTo(arrowX - arrowSize * 0.25 + 2, arrowY + 2 - arrowSize * 0.8);
		ctx.lineTo(arrowX + arrowSize * 0.25 + 2, arrowY + 2 - arrowSize * 0.8);
		ctx.lineTo(arrowX + arrowSize * 0.25 + 2, arrowY + 2);
		ctx.lineTo(arrowX + arrowSize * 0.5 + 2, arrowY + 2);
	}
	ctx.closePath();
	ctx.fill();
	
	// Arrow main
	ctx.globalAlpha = alpha;
	ctx.fillStyle = mainColor;
	ctx.strokeStyle = '#ffffff';
	ctx.lineWidth = 2;
	ctx.beginPath();
	if (arrowDirection === -1) { // Up arrow
		ctx.moveTo(arrowX, arrowY - arrowSize * 0.6);
		ctx.lineTo(arrowX - arrowSize * 0.5, arrowY);
		ctx.lineTo(arrowX - arrowSize * 0.25, arrowY);
		ctx.lineTo(arrowX - arrowSize * 0.25, arrowY + arrowSize * 0.8);
		ctx.lineTo(arrowX + arrowSize * 0.25, arrowY + arrowSize * 0.8);
		ctx.lineTo(arrowX + arrowSize * 0.25, arrowY);
		ctx.lineTo(arrowX + arrowSize * 0.5, arrowY);
	} else { // Down arrow
		ctx.moveTo(arrowX, arrowY + arrowSize * 0.6);
		ctx.lineTo(arrowX - arrowSize * 0.5, arrowY);
		ctx.lineTo(arrowX - arrowSize * 0.25, arrowY);
		ctx.lineTo(arrowX - arrowSize * 0.25, arrowY - arrowSize * 0.8);
		ctx.lineTo(arrowX + arrowSize * 0.25, arrowY - arrowSize * 0.8);
		ctx.lineTo(arrowX + arrowSize * 0.25, arrowY);
		ctx.lineTo(arrowX + arrowSize * 0.5, arrowY);
	}
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	
	// Text shadow
	ctx.globalAlpha = alpha * 0.8;
	ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
	ctx.fillText(displayText, screenX + 2, textY + 2);
	
	// Main text with stroke
	ctx.globalAlpha = alpha;
	ctx.fillStyle = mainColor;
	ctx.strokeStyle = '#000000';
	ctx.lineWidth = 3;
	ctx.strokeText(displayText, screenX, textY);
	ctx.fillText(displayText, screenX, textY);
	
	ctx.restore();
}

function render() {
        // CRITICAL: Guard against null objects during initialization
        if (!environment || !player || !enemies || !npcs || !ui) {
                console.log('[Main] Render deferred - core objects not ready:', {
                        environment: !!environment,
                        player: !!player, 
                        enemies: !!enemies,
                        npcs: !!npcs,
                        ui: !!ui
                });
                return;
        }

        // Apply screen shake only to world layers (not UI)
        // Optimized: Calculate offsets once, apply transform once for all world elements
        let __shakeApplied = false;
        let shakeOffsetX = 0;
        let shakeOffsetY = 0;
        
        if (state.shakeTime > 0 && state.shakeDur > 0) {
                const k = Math.max(0, Math.min(1, state.shakeTime / state.shakeDur));
                // Combine time-based ease and amplitude progress so shake starts soft and grows
                const timeEase = k * k; // ease-out for shake life
                const ampEase = Math.max(0, Math.min(1, state.shakeProgress || 0));
                const intensity = state.shakeMag * timeEase * (0.45 + 0.55 * ampEase);
                
                // Use original game's shake offset formula with rotating base axes
                const s = Math.sin(state.shakePhase || 0);
                const c = Math.cos((state.shakePhase || 0) * 0.8 + 1.1);
                const ax = state.shakeBaseAX || 1;
                const ay = state.shakeBaseAY || 0;
                shakeOffsetX = (ax * s + ay * c * 0.6) * intensity;
                shakeOffsetY = (ay * s + ax * c * 0.6) * intensity;
                
                // Apply shake transform once for all world elements (batched rendering)
                ctx.save();
                ctx.translate(shakeOffsetX, shakeOffsetY);
                __shakeApplied = true;
        }

        environment.draw(ctx, { x: state.cameraX, y: state.cameraY }, { width: state.viewportWidth, height: state.viewportHeight });

        // Draw abilities (behind enemies for proper z-sorting)
        if (window.abilityManager) {
                window.abilityManager.draw(ctx, { x: state.cameraX, y: state.cameraY }, player);
        }

        // Behind-enemy bullet layer
        if (typeof projectiles.drawLayer === 'function') projectiles.drawLayer(ctx, { x: state.cameraX, y: state.cameraY }, true);
        enemies.draw(ctx, { x: state.cameraX, y: state.cameraY }, { width: state.viewportWidth, height: state.viewportHeight });
        // Draw neutral NPCs between enemies and player so player renders on top
        // Instead of drawing barks here, collect NPCs and draw barks at the very end over overlays
        window._npcBarkList = [];
        npcs.draw(ctx, { x: state.cameraX, y: state.cameraY }, { width: state.viewportWidth, height: state.viewportHeight });
        // Refresh world mouse (in case camera moved this frame)
        try { window._mouseWorldX = state.cameraX + state.mouse.x; window._mouseWorldY = state.cameraY + state.mouse.y; } catch(_) {}
        // Aim override for weapon 7: snap facing to hovered target if present, else red priority
        let __aimX = state.mouse.x, __aimY = state.mouse.y;
        try {
                if (projectiles && projectiles.currentIndex === 6 && state.mouseDown && enemies && typeof enemies.queryCircle === 'function') {
                        const radius = 350;
                        let active = null;
                        // Mouse-over wins
                        try {
                                const mwx = state.cameraX + state.mouse.x;
                                const mwy = state.cameraY + state.mouse.y;
                                const hover = enemies.queryCircle(mwx, mwy, 80) || [];
                                let bestHoverD2 = Infinity;
                                for (let i = 0; i < hover.length; i++) {
                                        const e = hover[i];
                                        if (!e || !e.alive) continue;
                                        const dxm = mwx - e.x;
                                        const dym = mwy - e.y;
                                        const rad = (e.radius || 24);
                                        const d2m = dxm * dxm + dym * dym;
                                        if (d2m <= rad * rad && d2m < bestHoverD2) { bestHoverD2 = d2m; active = e; }
                                }
                        } catch(_) {}
                        // Fallback: closest to player within radius
                        if (!active) {
                                const list = enemies.queryCircle(player.x, player.y, radius) || [];
                                let bestD2 = Infinity;
                                for (let i = 0; i < list.length; i++) {
                                        const e = list[i];
                                        if (!e || !e.alive) continue;
                                        const dx = e.x - player.x;
                                        const dy = e.y - player.y;
                                        const d2 = dx * dx + dy * dy;
                                        if (d2 < bestD2) { bestD2 = d2; active = e; }
                                }
                        }
                        if (active) { __aimX = active.x - state.cameraX; __aimY = active.y - state.cameraY; }
                }
        } catch(_) {}
        player.draw(ctx, { x: state.cameraX, y: state.cameraY }, { x: __aimX, y: __aimY });
        // Draw persistent weapon 7 reloading label if present
        try {
                if (projectiles && projectiles.currentIndex === 6 && state.mouseDown && (projectiles.ammo7ReloadTimer || 0) > 0 && window.player) {
                        const pr = window.player.radius || 26;
                        const sx = window.player.x - state.cameraX;
                        const sy = window.player.y - state.cameraY - (pr + 18);
                        ctx.save();
                        ctx.globalAlpha = 1;
                        ctx.font = 'bold 18px sans-serif';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'bottom';
                        ctx.lineWidth = 4;
                        ctx.strokeStyle = 'rgba(0,0,0,0.7)';
                        ctx.strokeText('Reloading', sx, sy);
                        ctx.fillStyle = '#ffffff';
                        ctx.fillText('Reloading', sx, sy);
                        ctx.restore();
                } else {
                        try { window._weapon7ReloadingLabel = null; } catch(_) {}
                }
        } catch(_) {}
        // NPC talk tooltip when near
        (function drawNpcTalkHint(){
                if (dialogue && dialogue.open) return;
                let nearest = null; let bestD2 = Infinity; let talkR = 0;
                for (let i = 0; i < npcs.items.length; i++) {
                        const n = npcs.items[i];
                        if (!n || !n.alive) continue;
                        // Suppress talk hint for NPCs that disabled talk (or currently following)
                        if (n._disableTalk || n.state === 'follow') continue;
                        const dx = n.x - player.x, dy = n.y - player.y;
                        const d2 = dx*dx + dy*dy;
                        let r = (n.radius || 24) + (player.radius || 26) + 36;
                        try { if (typeof n.talkRangeBoost === 'number') r += Math.max(0, n.talkRangeBoost); } catch(_) {}
                        if (d2 <= r * r && d2 < bestD2) { bestD2 = d2; nearest = n; talkR = r; }
                }
                if (nearest) {
                        // Suppress NPC bark bubble while talk hint is showing
                        try { if (nearest._bark) { nearest._bark.visible = false; nearest._bark.phase = 'gap'; nearest._bark.timer = Math.max(nearest._bark.timer, 0.25); } } catch(_) {}
                        state.talkHintNpcId = nearest.id;
                        const sx = nearest.x - state.cameraX;
                        const sy = nearest.y - state.cameraY;
                        const label = 'Press E to Talk';
                        ctx.save();
                        ctx.font = 'bold 16px sans-serif';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        const metrics = ctx.measureText(label);
                        const tw = Math.ceil(metrics.width);
                        const th = 22;
                        const padX = 10, padY = 6;
                        const bx = Math.round(sx - tw / 2 - padX);
                        const by = Math.round(sy - (nearest.radius || 24) - 36 - th / 2 - padY);
                        const bw = Math.round(tw + padX * 2);
                        const bh = Math.round(th + padY * 2);
                        // Box
                        ctx.fillStyle = 'rgba(0,0,0,0.65)';
                        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.rect(bx + 0.5, by + 0.5, bw, bh);
                        ctx.fill();
                        ctx.stroke();
                        // Text
                        ctx.fillStyle = '#ffffff';
                        ctx.fillText(label, Math.round(sx), Math.round(by + bh / 2));
                        ctx.restore();
                } else {
                        state.talkHintNpcId = null;
                }
        })();
        // Draw chests and artifacts on top of ground, below bullets front layer
        for (let i = 0; i < chests.length; i++) chests[i].draw(ctx, { x: state.cameraX, y: state.cameraY }, player);
        // Draw currency pickups (ducats and blood markers)
        if (Array.isArray(window.ducatPickups)) {
                for (let i = 0; i < window.ducatPickups.length; i++) {
                        const d = window.ducatPickups[i];
                        if (d && typeof d.draw === 'function') d.draw(ctx, { x: state.cameraX, y: state.cameraY });
                }
        }
        if (Array.isArray(window.bloodMarkerPickups)) {
                for (let i = 0; i < window.bloodMarkerPickups.length; i++) {
                        const m = window.bloodMarkerPickups[i];
                        if (m && typeof m.draw === 'function') m.draw(ctx, { x: state.cameraX, y: state.cameraY });
                }
        }
        // Draw extraction zone overlay and UI
        if (scene.current === 'level' && extractionZone && typeof extractionZone.draw === 'function') extractionZone.draw(ctx, { x: state.cameraX, y: state.cameraY }, player);
        if (scene.current === 'level' && hereticExtractionZone && typeof hereticExtractionZone.draw === 'function') hereticExtractionZone.draw(ctx, { x: state.cameraX, y: state.cameraY }, player);
        // Draw Ready to Deploy zone in lobby
        if (scene.current === 'lobby') {
                if (!window._readyZone && window.GameObjects && window.GameObjects.ReadyZone) {
                        window._readyZone = new window.GameObjects.ReadyZone(0, 0, 300);
                }
                if (window._readyZone && typeof window._readyZone.draw === 'function') {
                        window._readyZone.draw(ctx, { x: state.cameraX, y: state.cameraY }, player);
                }
        }
    // Draw boss drops
    (function drawBossDrops(){
        if (scene.current !== 'level') return;
        const arr = window.bossDrops || [];
        for (let i = 0; i < arr.length; i++) {
            const d = arr[i];
            if (d && typeof d.draw === 'function') d.draw(ctx, { x: state.cameraX, y: state.cameraY });
        }
    })();
        // Front bullet layer (and VFX)
        if (typeof projectiles.drawLayer === 'function') projectiles.drawLayer(ctx, { x: state.cameraX, y: state.cameraY }, false);
        else projectiles.draw(ctx, { x: state.cameraX, y: state.cameraY });

        // Draw secondary fire placement indicators
        if (projectiles && typeof projectiles.drawSecondaryIndicator === 'function') {
                projectiles.drawSecondaryIndicator(ctx, { x: state.cameraX, y: state.cameraY });
        }

        // Remove shake transform before UI
        if (__shakeApplied) ctx.restore();

        // Damage vignette overlay (dark red edges), drawn beneath UI
        if ((state.vignette || 0) > 0.001) {
                const v = Math.max(0, Math.min(1, state.vignette || 0));
                const w = state.viewportWidth;
                const h = state.viewportHeight;
                const cx = w / 2;
                const cy = h / 2;
                // Inner radius covers center safe zone, outer radius reaches corners
                const maxR = Math.hypot(cx, cy);
                const innerR = Math.max(0, maxR * 0.5);
                const outerR = Math.max(innerR + 1, maxR * 0.98);
                const g = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
                // Alpha scales nonlinearly for punchy start but soft tail
                const a = Math.pow(v, 0.6) * 0.95;
                g.addColorStop(0, 'rgba(120, 0, 0, 0)');
                g.addColorStop(0.5, `rgba(100, 0, 0, ${a * 0.35})`);
                g.addColorStop(0.82, `rgba(70, 0, 0, ${a * 0.7})`);
                g.addColorStop(1, `rgba(50, 0, 0, ${a})`);
                ctx.save();
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);
                // Deepen darkness using multiply black gradient for clearer vignette
                ctx.globalCompositeOperation = 'multiply';
                const gb = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
                gb.addColorStop(0, 'rgba(0,0,0,0)');
                gb.addColorStop(1, `rgba(0,0,0, ${a * 0.65})`);
                ctx.fillStyle = gb;
                ctx.fillRect(0, 0, w, h);
                ctx.globalCompositeOperation = 'source-over';
                ctx.restore();
        }

        // Dialogue overlay (modal)
        if (dialogue && dialogue.open && typeof dialogue.draw === 'function') {
                dialogue.draw(ctx, state.viewportWidth, state.viewportHeight);
        }



        // Scene label for clarity
        ctx.save();
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillText(scene.current === 'lobby' ? 'Lobby' : 'Level', 10, 10);
        ctx.restore();

        // Extraction end overlay
        if (state.extractionEnd) {
                ctx.save();
                ctx.fillStyle = 'rgba(0,0,0,0.6)';
                ctx.fillRect(0, 0, state.viewportWidth, state.viewportHeight);
                
                // Draw framed background box for better readability
                const hasAccomplishments = (state.extractionEnd.type === 'win' && state.missionAccomplishments);
                const frameWidth = 600;
                const frameHeight = hasAccomplishments ? 400 : 200;
                const frameX = (state.viewportWidth - frameWidth) / 2;
                const frameY = (state.viewportHeight - frameHeight) / 2 - 20;
                
                // Frame background with high opacity
                ctx.fillStyle = 'rgba(20, 20, 30, 0.95)';
                ctx.fillRect(frameX, frameY, frameWidth, frameHeight);
                
                // Frame border
                ctx.strokeStyle = '#d4af37'; // Gold border
                ctx.lineWidth = 3;
                ctx.strokeRect(frameX, frameY, frameWidth, frameHeight);
                
                // Inner glow effect
                ctx.strokeStyle = 'rgba(212, 175, 55, 0.3)';
                ctx.lineWidth = 8;
                ctx.strokeRect(frameX + 4, frameY + 4, frameWidth - 8, frameHeight - 8);
                
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.font = 'bold 48px sans-serif';
                
                // Check if player is evil for heretic ending display
                let isEvil = false;
                try { isEvil = (typeof window !== 'undefined' && window.__killThemAllLocked === true); } catch(_) {}
                
                let title = 'You Lose';
                if (state.extractionEnd.type === 'win') {
                        title = 'Mission Complete';
                } else if (state.extractionEnd.type === 'heretic') {
                        // Evil players win with heretic ending, non-evil players lose
                        title = isEvil ? 'You Win' : 'You Lose';
                }
                
                ctx.fillStyle = '#ffffff';
                ctx.fillText(title, state.viewportWidth / 2, frameY + 60);
                
                // Show mission accomplishments for successful extraction (win type)
                if (state.extractionEnd.type === 'win' && state.missionAccomplishments) {
                        const acc = state.missionAccomplishments;
                        ctx.font = 'bold 18px sans-serif';
                        ctx.fillStyle = '#ffd700'; // Gold color
                        ctx.fillText('Mission Accomplishments:', state.viewportWidth / 2, frameY + 100);
                        
                        // Accomplishment list
                        const lineHeight = 24;
                        let yOffset = frameY + 130;
                        ctx.font = '16px sans-serif';
                        ctx.textAlign = 'left';
                        
                        // Helper to draw accomplishment line
                        const drawAccomplishment = (completed, text, vp, y) => {
                                const checkX = state.viewportWidth / 2 - 180;
                                const textX = checkX + 25;
                                
                                // Draw checkmark or cross
                                ctx.font = 'bold 18px sans-serif';
                                ctx.fillStyle = completed ? '#00ff00' : '#666666';
                                ctx.textAlign = 'center';
                                ctx.fillText(completed ? '✓' : '✗', checkX, y);
                                
                                // Draw text
                                ctx.font = '16px sans-serif';
                                ctx.fillStyle = completed ? '#ffffff' : '#888888';
                                ctx.textAlign = 'left';
                                ctx.fillText(text, textX, y);
                                
                                // Draw VP value
                                ctx.font = 'bold 16px monospace';
                                ctx.fillStyle = completed ? '#ffd700' : '#666666';
                                ctx.textAlign = 'right';
                                ctx.fillText(`+${vp} VP`, state.viewportWidth / 2 + 180, y);
                        };
                        
                        // List accomplishments
                        drawAccomplishment(acc.artilleryWitchKilled, 'Kill Artillery Witch', 3, yOffset);
                        yOffset += lineHeight;
                        
                        drawAccomplishment(acc.prisonerMissionSuccess, 'Help Ecclesiastic Prisoner Complete Mission', 1, yOffset);
                        yOffset += lineHeight;
                        
                        drawAccomplishment(acc.hereticPriestKilled, 'Kill Heretic Priest', 2, yOffset);
                        yOffset += lineHeight;
                        
                        // Artifact health with condition label
                        const artifactCondition = acc.artifactHealthPercent >= 100 ? 'Pristine' :
                                                 acc.artifactHealthPercent >= 75 ? 'Good' :
                                                 acc.artifactHealthPercent >= 50 ? 'Damaged' :
                                                 acc.artifactHealthPercent >= 25 ? 'Critical' : 
                                                 acc.artifactHealthPercent > 0 ? 'Nearly Destroyed' : 'Broken Fragments';
                        const artifactHealthDisplay = Math.round(acc.artifactHealthPercent);
                        drawAccomplishment(true, `Extract Artifact (${artifactCondition} - ${artifactHealthDisplay}%)`, acc.artifactVP, yOffset);
                        yOffset += lineHeight + 8;
                        
                        // Total VP line
                        ctx.font = 'bold 18px sans-serif';
                        ctx.fillStyle = '#ffd700';
                        ctx.textAlign = 'center';
                        ctx.fillText(`Total Victory Points Earned: ${acc.totalVP} VP`, state.viewportWidth / 2, yOffset);
                } else if (state.extractionEnd.reason) {
                        // Show reason text for failures
                        ctx.font = '20px sans-serif';
                        ctx.fillStyle = '#ffffff';
                        ctx.textAlign = 'center';
                        ctx.fillText(state.extractionEnd.reason, state.viewportWidth / 2, frameY + 100);
                }
                
                // Button: Return to Lobby (positioned at bottom of frame)
                const bw = 220, bh = 56;
                const bx = Math.round(state.viewportWidth / 2 - bw / 2);
                const by = Math.round(frameY + frameHeight - bh - 30);
                ctx.fillStyle = '#2c3343';
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.rect(bx + 0.5, by + 0.5, bw, bh);
                ctx.fill();
                ctx.stroke();
                ctx.font = '22px sans-serif';
                ctx.fillStyle = '#ffffff';
                ctx.fillText('Return to Lobby', state.viewportWidth / 2, by + bh / 2 + 2);
                ctx.restore();
                state.extractionButtonRect = { x: bx, y: by, w: bw, h: bh };
        }

        // Draw NPC barks last so they appear above extraction overlays
        (function drawNpcBarksLast(){
                try {
                        const list = window._npcBarkList || [];
                        for (let i = 0; i < list.length; i++) {
                                const n = list[i];
                                if (!n || !n.alive) continue;
                                const sx = n.x - state.cameraX;
                                const sy = n.y - state.cameraY;
                                const b = n._bark;
                                if (!b || !b.visible || !Array.isArray(b.lines) || b.lines.length === 0) continue;
                                const text = String(b.lines[Math.max(0, Math.min(b.lines.length - 1, b.idx))] || '');
                                if (!text) continue;
                                const bob = Math.sin((n._t || 0) * 2.6) * 4;
                                const bx = sx;
                                const by = sy - n.radius - 48 + bob;
                                ctx.save();
                                ctx.font = '14px sans-serif';
                                ctx.textAlign = 'center';
                                ctx.textBaseline = 'middle';
                                const metrics = ctx.measureText(text);
                                const tw = Math.ceil(metrics.width);
                                const padX = 10, padY = 6;
                                const bw = tw + padX * 2;
                                const bh = 24 + padY * 2;
                                const fade = Math.max(0, Math.min(1, b.fade || 0));
                                const scale = 0.85 + 0.15 * fade;
                                ctx.globalAlpha = 0.65 * fade;
                                ctx.translate(Math.round(bx), Math.round(by));
                                ctx.scale(scale, scale);
                                ctx.translate(-Math.round(bx), -Math.round(by));
                                ctx.fillStyle = 'rgba(0,0,0,1)';
                                ctx.strokeStyle = '#000000';
                                ctx.lineWidth = 2;
                                ctx.beginPath();
                                ctx.rect(Math.round(bx - bw / 2) + 0.5, Math.round(by - bh / 2) + 0.5, bw, bh);
                                ctx.fill();
                                ctx.stroke();
                                ctx.strokeStyle = 'rgba(255,255,255,' + (0.2 * fade) + ')';
                                ctx.beginPath();
                                ctx.moveTo(bx, by + bh / 2);
                                ctx.lineTo(sx, sy - n.radius);
                                ctx.stroke();
                                ctx.globalAlpha = fade;
                                ctx.fillStyle = b.color || '#ffb15a';
                                ctx.fillText(text, Math.round(bx), Math.round(by));
                                ctx.restore();
                        }
                } catch(_) {}
                window._npcBarkList = null;
        })();

	// Guard/Wave guidance arrow: points to gold chest, then artifact if on the ground
	if (modeTimer.currentName && (modeTimer.currentName.startsWith('Guard') || modeTimer.currentName.startsWith('Wave'))) {
                let target = null;
                const goldChest = chests.find(c => c && c.variant === 'gold');
                if (goldChest) {
                        if (!goldChest.opened) {
                                target = { x: goldChest.x, y: goldChest.y, style: 'chest' };
			} else if (goldChest.artifact && !goldChest.artifact.carriedBy) {
                                target = { x: goldChest.artifact.x, y: goldChest.artifact.y, style: 'artifact' };
                        }
                }
                if (target && state.arrowAlpha > 0.001) {
                        const px = player.x - state.cameraX;
                        const py = player.y - state.cameraY;
                        const dx = target.x - player.x;
                        const dy = target.y - player.y;
                        const ang = Math.atan2(dy, dx);
                        // Position the arrow a bit away from the player along the direction
                        const radius = 250;
                        const ax = px + Math.cos(ang) * radius;
                        const ay = py + Math.sin(ang) * radius;
                        ctx.save();
                        ctx.translate(ax, ay);
                        ctx.rotate(ang);
                        // Transparent arrow with color based on phase (gold chest vs blue artifact)
                        const len = 36;
                        const halfW = 10;
                        ctx.globalAlpha = 0.75 * state.arrowAlpha;
                        if (target.style === 'artifact') {
                                ctx.fillStyle = '#8af7ff';
                                ctx.strokeStyle = '#2bc7d6';
                        } else {
                                ctx.fillStyle = '#d4af37';
                                ctx.strokeStyle = '#8a6d1f';
                        }
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(len, 0);
                        ctx.lineTo(-8, halfW);
                        ctx.lineTo(-8, -halfW);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();
                        ctx.restore();
                        ctx.globalAlpha = 1.0;
                }
        }

        // While Backquote (`) or tilde (~) is held: show arrow to nearest NPC
        if (state.keys.Backquote || state.keys['~'] || state.keys['`']) {
                let nearestA = null, bestA = Infinity;
                let nearestB = null, bestB = Infinity;
                for (let i = 0; i < npcs.items.length; i++) {
                        const n = npcs.items[i];
                        if (!n || !n.alive) continue;
                        const dx = n.x - player.x;
                        const dy = n.y - player.y;
                        const d2 = dx * dx + dy * dy;
                        if (n.name === 'NPC_A') { if (d2 < bestA) { bestA = d2; nearestA = n; } }
                        if (n.name === 'NPC_B') { if (d2 < bestB) { bestB = d2; nearestB = n; } }
                }
                const px = player.x - state.cameraX;
                const py = player.y - state.cameraY;
                const drawNpcArrow = (target, fill, stroke) => {
                        if (!target) return;
                        const dx = target.x - player.x;
                        const dy = target.y - player.y;
                        const ang = Math.atan2(dy, dx);
                        const dist = Math.hypot(dx, dy);
                        // Fade arrow when close
                        const near = 500, far = 2000;
                        let fade = 1;
                        if (dist <= near) fade = 0; else if (dist >= far) fade = 1; else fade = (dist - near) / (far - near);
                        const radius = 250;
                        const ax = px + Math.cos(ang) * radius;
                        const ay = py + Math.sin(ang) * radius;
                        ctx.save();
                        ctx.translate(ax, ay);
                        ctx.rotate(ang);
                        const len = 36;
                        const halfW = 10;
                        ctx.globalAlpha = 0.75 * fade;
                        ctx.fillStyle = fill;
                        ctx.strokeStyle = stroke;
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(len, 0);
                        ctx.lineTo(-8, halfW);
                        ctx.lineTo(-8, -halfW);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();
                        ctx.restore();
                        ctx.globalAlpha = 1.0;
                };
                // NPC_A arrow (forest green)
                drawNpcArrow(nearestA, '#228b22', '#0d4f0d');
                // NPC_B arrow (maroon)
                drawNpcArrow(nearestB, '#800000', '#4d0000');
        }
        
        // Show light blue arrow pointing to artifact carrier (for other players)
        if (window.networkManager && window.networkManager.artifactCarrierId) {
                // Check if someone else (not local player) has the artifact
                if (window.networkManager.artifactCarrierId !== window.networkManager.playerId) {
                        const otherPlayers = window.networkManager.getOtherPlayers?.() || [];
                        const carrier = otherPlayers.find(p => p.id === window.networkManager.artifactCarrierId);
                        if (carrier) {
                                const px = player.x - state.cameraX;
                                const py = player.y - state.cameraY;
                                const dx = carrier.x - player.x;
                                const dy = carrier.y - player.y;
                                const ang = Math.atan2(dy, dx);
                                const dist = Math.hypot(dx, dy);
                                // Fade arrow when close
                                const near = 500, far = 2000;
                                let fade = 1;
                                if (dist <= near) fade = 0; else if (dist >= far) fade = 1; else fade = (dist - near) / (far - near);
                                const radius = 250;
                                const ax = px + Math.cos(ang) * radius;
                                const ay = py + Math.sin(ang) * radius;
                                ctx.save();
                                ctx.translate(ax, ay);
                                ctx.rotate(ang);
                                const len = 36;
                                const halfW = 10;
                                ctx.globalAlpha = 0.75 * fade;
                                ctx.fillStyle = '#4FC3F7'; // Light blue
                                ctx.strokeStyle = '#1976D2'; // Darker blue for contrast
                                ctx.lineWidth = 2;
                                ctx.beginPath();
                                ctx.moveTo(len, 0);
                                ctx.lineTo(-8, halfW);
                                ctx.lineTo(-8, -halfW);
                                ctx.closePath();
                                ctx.fill();
                                ctx.stroke();
                                ctx.restore();
                                ctx.globalAlpha = 1.0;
                        }
                }
        }
	// Check if local player is carrying the artifact (for inventory UI display)
	const artifactCarriedLocally = chests.some(c => c && c.artifact && c.artifact.carriedBy);
	// artifactIsOut should only be true when LOCAL PLAYER is carrying it
	const artifactIsOut = (window.networkManager?.artifactCarrierId === window.networkManager?.playerId) || artifactCarriedLocally;
	const artifactCarriedForGuidance = artifactCarriedLocally || (window.networkManager && window.networkManager.artifactCarrierId != null);
        
        // Check if local player is converted to evil
        let __conv = false; try { __conv = (typeof window !== 'undefined' && window.__killThemAllLocked === true); } catch(_) {}
        
        // Check if artifact carrier is an evil player (for non-evil players to track them)
        let artifactCarrierIsEvil = false;
        let artifactCarrierPosition = null;
        let localPlayerHasArtifact = false;
        
        if (window.networkManager) {
                if (window.networkManager.artifactCarrierId === window.networkManager.playerId) {
                        // Local player has the artifact
                        localPlayerHasArtifact = true;
                } else if (window.networkManager.artifactCarrierId) {
                        // Remote player has the artifact - check if they're evil
                        const otherPlayers = window.networkManager.getOtherPlayers?.() || [];
                        const carrier = otherPlayers.find(p => p.id === window.networkManager.artifactCarrierId);
                        if (carrier && carrier.evilLocked) {
                                artifactCarrierIsEvil = true;
                                artifactCarrierPosition = { x: carrier.x, y: carrier.y };
                        }
                }
        } else if (artifactCarriedLocally) {
                localPlayerHasArtifact = true;
        }
        
        // When carrying artifact: show arrows to Boss (red) and Extraction zone (green)
        // UNLESS an evil player is holding it (then non-evil players only see tracking arrows)
        const showNormalArrows = artifactCarriedForGuidance && !artifactCarrierIsEvil;
        if (showNormalArrows) {
                // Boss arrow (red) - shown to non-evil players when non-evil has artifact, or to evil player when non-evil has artifact
                if (!__conv || (__conv && !localPlayerHasArtifact)) {
                        let boss = null;
                        try {
                                for (let i = 0; i < enemies.items.length; i++) {
                                        const e = enemies.items[i];
                                        if (!e || !e.alive) continue;
                                        if (window.ArtilleryWitch && e instanceof window.ArtilleryWitch) { boss = e; break; }
                                }
                        } catch(e) {}
                        if (boss) {
                                const px = player.x - state.cameraX;
                                const py = player.y - state.cameraY;
                                const dx = boss.x - player.x;
                                const dy = boss.y - player.y;
                                const ang = Math.atan2(dy, dx);
                                const distToBoss = Math.hypot(dx, dy);
                                // Fade arrow when close to boss
                                const near = 500, far = 2000;
                                let fade = 1;
                                if (distToBoss <= near) fade = 0; else if (distToBoss >= far) fade = 1; else fade = (distToBoss - near) / (far - near);
                                const radius = 250;
                                const ax = px + Math.cos(ang) * radius;
                                const ay = py + Math.sin(ang) * radius;
                                ctx.save();
                                ctx.translate(ax, ay);
                                ctx.rotate(ang);
                                const len = 36;
                                const halfW = 10;
                                ctx.globalAlpha = 0.75 * fade;
                                ctx.fillStyle = '#ff4d4d';
                                ctx.strokeStyle = '#8a1f1f';
                                ctx.lineWidth = 2;
                                ctx.beginPath();
                                ctx.moveTo(len, 0);
                                ctx.lineTo(-8, halfW);
                                ctx.lineTo(-8, -halfW);
                                ctx.closePath();
                                ctx.fill();
                                ctx.stroke();
                                ctx.restore();
                                ctx.globalAlpha = 1.0;
                        }
                }

                // Extraction zone arrow (green) - shown to non-evil players when non-evil has artifact, or to evil player when non-evil has artifact
                if ((!__conv || (__conv && !localPlayerHasArtifact)) && extractionZone) {
                        const px = player.x - state.cameraX;
                        const py = player.y - state.cameraY;
                        const dx = extractionZone.x - player.x;
                        const dy = extractionZone.y - player.y;
                        const ang = Math.atan2(dy, dx);
                        const distToZone = Math.hypot(dx, dy);
                        // Fade arrow when close to extraction zone
                        const nearZ = 500, farZ = 2000;
                        let fadeZ = 1;
                        if (distToZone <= nearZ) fadeZ = 0; else if (distToZone >= farZ) fadeZ = 1; else fadeZ = (distToZone - nearZ) / (farZ - nearZ);
                        const radius = 250;
                        const ax = px + Math.cos(ang) * radius;
                        const ay = py + Math.sin(ang) * radius;
                        ctx.save();
                        ctx.translate(ax, ay);
                        ctx.rotate(ang);
                        const len = 36;
                        const halfW = 10;
                        ctx.globalAlpha = 0.75 * fadeZ;
                        ctx.fillStyle = '#21f07a';
                        ctx.strokeStyle = '#0c5b34';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(len, 0);
                        ctx.lineTo(-8, halfW);
                        ctx.lineTo(-8, -halfW);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();
                        ctx.restore();
                        ctx.globalAlpha = 1.0;
                }
                // Heretic extraction zone arrow (red) - only show to evil player when they have artifact
                if (__conv && localPlayerHasArtifact && hereticExtractionZone) {
                        const px = player.x - state.cameraX;
                        const py = player.y - state.cameraY;
                        const dx = hereticExtractionZone.x - player.x;
                        const dy = hereticExtractionZone.y - player.y;
                        const ang = Math.atan2(dy, dx);
                        const distToZone = Math.hypot(dx, dy);
                        const nearZ = 500, farZ = 2000;
                        let fadeZ = 1;
                        if (distToZone <= nearZ) fadeZ = 0; else if (distToZone >= farZ) fadeZ = 1; else fadeZ = (distToZone - nearZ) / (farZ - nearZ);
                        const radius = 250;
                        const ax = px + Math.cos(ang) * radius;
                        const ay = py + Math.sin(ang) * radius;
                        ctx.save();
                        ctx.translate(ax, ay);
                        ctx.rotate(ang);
                        const len = 36;
                        const halfW = 10;
                        ctx.globalAlpha = 0.75 * fadeZ;
                        ctx.fillStyle = '#ff4d4d';
                        ctx.strokeStyle = '#8a1f1f';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(len, 0);
                        ctx.lineTo(-8, halfW);
                        ctx.lineTo(-8, -halfW);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();
                        ctx.restore();
                        ctx.globalAlpha = 1.0;
                }
        }
        
        // For non-evil players: show arrows to track evil artifact carrier
        if (!__conv && artifactCarrierIsEvil && artifactCarrierPosition) {
                // Arrow pointing to the evil artifact carrier (bright cyan to indicate it's the artifact)
                const px = player.x - state.cameraX;
                const py = player.y - state.cameraY;
                const dx = artifactCarrierPosition.x - player.x;
                const dy = artifactCarrierPosition.y - player.y;
                const ang = Math.atan2(dy, dx);
                const distToCarrier = Math.hypot(dx, dy);
                const nearC = 500, farC = 2000;
                let fadeC = 1;
                if (distToCarrier <= nearC) fadeC = 0; else if (distToCarrier >= farC) fadeC = 1; else fadeC = (distToCarrier - nearC) / (farC - nearC);
                const radius = 250;
                const ax = px + Math.cos(ang) * radius;
                const ay = py + Math.sin(ang) * radius;
                ctx.save();
                ctx.translate(ax, ay);
                ctx.rotate(ang);
                const len = 36;
                const halfW = 10;
                ctx.globalAlpha = 0.75 * fadeC;
                ctx.fillStyle = '#8af7ff'; // Artifact cyan color
                ctx.strokeStyle = '#2bc7d6';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(len, 0);
                ctx.lineTo(-8, halfW);
                ctx.lineTo(-8, -halfW);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();
                ctx.globalAlpha = 1.0;
                
                // Also show arrow to heretic extraction zone so they know where the evil player is trying to go
                if (hereticExtractionZone) {
                        const dx2 = hereticExtractionZone.x - player.x;
                        const dy2 = hereticExtractionZone.y - player.y;
                        const ang2 = Math.atan2(dy2, dx2);
                        const distToZone = Math.hypot(dx2, dy2);
                        const nearZ = 500, farZ = 2000;
                        let fadeZ = 1;
                        if (distToZone <= nearZ) fadeZ = 0; else if (distToZone >= farZ) fadeZ = 1; else fadeZ = (distToZone - nearZ) / (farZ - nearZ);
                        const ax2 = px + Math.cos(ang2) * radius;
                        const ay2 = py + Math.sin(ang2) * radius;
                        ctx.save();
                        ctx.translate(ax2, ay2);
                        ctx.rotate(ang2);
                        ctx.globalAlpha = 0.75 * fadeZ;
                        ctx.fillStyle = '#ff4d4d'; // Red for heretic zone
                        ctx.strokeStyle = '#8a1f1f';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(len, 0);
                        ctx.lineTo(-8, halfW);
                        ctx.lineTo(-8, -halfW);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();
                        ctx.restore();
                        ctx.globalAlpha = 1.0;
                }
        }
	const equipped = (player.inventory || []).filter(Boolean);
	const inventoryCount = Math.min(6, equipped.length);
	const getEquippedColor = (idx) => (equipped[idx]?.rarity?.color || '#ffffff');
	const getEquippedLabel = (idx) => (equipped[idx]?.label || '');
	// Render other players
	renderOtherPlayers(ctx);

	// Only show timer in Extraction mode
	const showTimer = (scene.current === 'level' && window.currentLevelType === 'extraction');
	ui.draw(ctx, state.viewportWidth, state.viewportHeight, player, { dead: player.health <= 0, respawnTimer: state.deathTimer, selectedSlotIndex: projectiles.currentIndex, inLobby: scene.current === 'lobby', modeName: showTimer ? modeTimer.currentName : null, modeTimeLeft: showTimer ? modeTimer.timeLeft : null, artifactCarried: artifactIsOut, inventoryCount, getEquippedColor, getEquippedLabel, mouseX: state.mouse.x, mouseY: state.mouse.y, mouseDown: state.mouseDown, weapon: projectiles.current, weaponIndex: projectiles.currentIndex, hideQuickbar: !!(dialogue && dialogue.open), quickbarFade: state.quickbarFade, invincible: state.invincible });

	// Draw loot pickup notification as UI overlay (above all game objects)
	drawLootNotification(ctx, player, { x: state.cameraX, y: state.cameraY });

        // Debug overlay
        if (DEBUG) {
                ctx.save();
                ctx.fillStyle = 'white';
                ctx.font = '12px monospace';
                const debugStatus = window.gameDebugger?.getStatus();
                const lines = [
                        `dt: ${state._lastDt?.toFixed?.(3) ?? 'n/a'}`,
                        `fps: ${debugStatus?.fps || 0}`,
                        `cam: (${state.cameraX.toFixed(1)}, ${state.cameraY.toFixed(1)})`,
                        `player: (${player.x.toFixed(1)}, ${player.y.toFixed(1)})`,
                        `mouse: (${state.mouse.x.toFixed(1)}, ${state.mouse.y.toFixed(1)})`,
                        `connected: ${window.networkManager?.connected ? 'YES' : 'NO'}`,
                        `players: ${(otherPlayers?.length || 0) + 1}`,
                        `events: net:${debugStatus?.counters?.networkMessages || 0} dmg:${debugStatus?.counters?.damageEvents || 0} enemy:${debugStatus?.counters?.enemySpawns || 0}`,
                        `bosses: events:${debugStatus?.counters?.bossEvents || 0}`,
                        `horde: ${window._lastHordeNumber || 0} difficulty:${window._lastHordeDifficulty || 'N/A'} spawned:${window._lastHordeSpawnCount || 0}`,
                        `hordeTimer: ${(window._hordeTimer || 0).toFixed(1)}s`,
		`ambient: spawned:${window._ambientSpawnedTotal || 0}`
	];
	const s = window._ambientState || {};
	lines.push(`ambientState: dyn:${s.dynamicAlive||0}/${s.tierCapDynamic||0} base:${s.baselineAlive||0} rate:${(s.rate||0).toFixed?.(2) || s.rate || 0} t${s.tierIdx||0}`);
	// Add loot level display
	const lootLvl = (player && typeof player.lootLevel === 'number') ? player.lootLevel : 0;
	lines.push(`lootLevel: ${lootLvl}`);
	// Move debug lines down to avoid overlap with two-row UI stat line (margin 16 + 2*18)
	const debugTop = 16 + 18 * 2 + 8;
                for (let i = 0; i < lines.length; i++) {
                        ctx.fillText(lines[i], 10, debugTop + i * 14);
                }
                ctx.restore();
        }
        
        // Merchant shop overlay - MUST BE LAST to draw on top of everything (debug, players, UI, etc.)
        if (window.merchantShop && window.merchantShop.open && typeof window.merchantShop.draw === 'function') {
                try {
                        window.merchantShop.draw(ctx, state.viewportWidth, state.viewportHeight, player);
                } catch(err) {
                        console.error('[Render] Error drawing merchant shop:', err);
                }
        }
        
        // Decay shake timer AFTER rendering so at least one frame uses it
        // This prevents shake from being zeroed before render on slow frames (e.g., dt ≈ 0.12)
        if (state.shakeTime > 0) {
                const dt = Number.isFinite(state._lastDt) ? state._lastDt : 0.016;
                state.shakeTime = Math.max(0, state.shakeTime - dt);
        }
}

// Export for use by GameLoop
window.clientRender = { render };
