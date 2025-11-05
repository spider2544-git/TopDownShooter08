// Trench Raid Mode
// Football field-style map: New Antioch (left) vs Heretic Legions (right)
// Objective: Retrieve artifact from right side and extract on left side

const BaseGameMode = require('./BaseGameMode.js');

class TrenchRaidMode extends BaseGameMode {
	
	// Define battlefield boundaries for enemy spawning
	getEnemySpawnBounds() {
		// Battlefield boundaries (between the two walls with buffer)
		const leftWallX = -4200;
		const rightWallX = 4200;
		return {
			minX: leftWallX + 300,  // 300 units right of left wall = -3900
			maxX: rightWallX - 300,  // 300 units left of right wall = +3900
			minY: -1400,             // Within map height
			maxY: 1400
		};
	}
	
	// Override enemy spawning to ensure they only spawn in the battlefield (between walls)
	computeEnemySpawns(environment, rng) {
		try {
			if (!environment) return [];
			
			const cfg = this.config.enemies;
			const enemyRadius = cfg.enemyRadius;
			const triesPerEnemy = cfg.triesPerEnemy;
			const totalCount = cfg.totalCount;
			
			// Battlefield boundaries (between the two walls with buffer)
			const leftWallX = -4200;
			const rightWallX = 4200;
			const minX = leftWallX + 300;  // 300 units right of left wall
			const maxX = rightWallX - 300;  // 300 units left of right wall
			const minY = -1400;  // Within map height
			const maxY = 1400;
			
			const list = [];
			
			const isClear = (x, y) => {
				if (!environment.isInsideBounds(x, y, enemyRadius)) return false;
				if (environment.circleHitsAny && environment.circleHitsAny(x, y, enemyRadius)) return false;
				// Ensure enemy is in battlefield area (between walls)
				if (x < minX || x > maxX) return false;
				if (y < minY || y > maxY) return false;
				return true;
			};
			
			for (let n = 0; n < totalCount; n++) {
				let placed = false;
				for (let t = 0; t < triesPerEnemy && !placed; t++) {
					// Spawn only in battlefield area
					const x = rng.randomFloat(minX, maxX);
					const y = rng.randomFloat(minY, maxY);
					if (isClear(x, y)) {
						const id = `enemy_${this.room.nextEnemyId++}`;
						
						// Determine enemy type based on config ratios
						const roll = rng.random();
						let type = 'basic';
						const ratios = cfg.typeRatios;
						
						if (roll < ratios.boomer) {
							type = 'boomer';
						} else if (roll < ratios.boomer + ratios.projectile) {
							type = 'projectile';
						} else if (roll < ratios.boomer + ratios.projectile + ratios.licker) {
							type = 'licker';
						} else if (roll < ratios.boomer + ratios.projectile + ratios.licker + (ratios.bigboy || 0)) {
							type = 'bigboy';
						} else if (roll < ratios.boomer + ratios.projectile + ratios.licker + (ratios.bigboy || 0) + (ratios.wallguy || 0)) {
							type = 'wallguy';
						}
						
						list.push({ id, x, y, type });
						placed = true;
					}
				}
			}
			
			console.log(`[TrenchRaid] Spawned ${list.length}/${totalCount} enemies in battlefield area (${minX} to ${maxX})`);
			return list;
		} catch (e) {
			console.error('[TrenchRaid] Failed to compute enemy spawns:', e);
			return [];
		}
	}
	
	// Generate defensive turrets for New Antioch wall gaps (2 per gap, 8 total)
	// Place one turret at TOP of each gap and one at BOTTOM of each gap
	getDefensiveTurrets() {
		const turrets = [];
		const newAntiochX = -4200;  // Wall position
		const turretOffset = 80;     // Distance behind wall
		const gapMargin = 50;        // Distance from gap edges
		
		// Wall segments are at y = -800, 0, +800 (each 400 units tall)
		// Wall at -800: covers -1000 to -600
		// Wall at 0: covers -200 to +200
		// Wall at 800: covers +600 to +1000
		
		// Gap 1: Top gap (from -1500 map edge to -1000 top of first wall)
		turrets.push({
			x: newAntiochX + turretOffset,
			y: -1500 + gapMargin,  // Near top edge of map
			faction: 'newantioch',
			size: 'large'
		});
		turrets.push({
			x: newAntiochX + turretOffset,
			y: -1000 - gapMargin,  // Near top of first wall
			faction: 'newantioch',
			size: 'large'
		});
		
		// Gap 2: Middle-top gap (from -600 bottom of first wall to -200 top of center wall)
		turrets.push({
			x: newAntiochX + turretOffset,
			y: -600 + gapMargin,  // Just below first wall
			faction: 'newantioch',
			size: 'large'
		});
		turrets.push({
			x: newAntiochX + turretOffset,
			y: -200 - gapMargin,  // Just above center wall
			faction: 'newantioch',
			size: 'large'
		});
		
		// Gap 3: Middle-bottom gap (from +200 bottom of center wall to +600 top of bottom wall)
		turrets.push({
			x: newAntiochX + turretOffset,
			y: 200 + gapMargin,   // Just below center wall
			faction: 'newantioch',
			size: 'large'
		});
		turrets.push({
			x: newAntiochX + turretOffset,
			y: 600 - gapMargin,   // Just above bottom wall
			faction: 'newantioch',
			size: 'large'
		});
		
		// Gap 4: Bottom gap (from +1000 bottom of last wall to +1500 map edge)
		turrets.push({
			x: newAntiochX + turretOffset,
			y: 1000 + gapMargin,  // Just below bottom wall
			faction: 'newantioch',
			size: 'large'
		});
		turrets.push({
			x: newAntiochX + turretOffset,
			y: 1500 - gapMargin,  // Near bottom edge of map
			faction: 'newantioch',
			size: 'large'
		});
		
		console.log(`[TrenchRaid] Generated ${turrets.length} defensive turrets for New Antioch gaps`);
		return turrets;
	}
	
	// Get gap positions to prevent environment obstacles from spawning there
	getGapPositions() {
		const newAntiochX = -4200;
		const gapHalfWidth = 250;  // Half width of gap (500 total)
		const gapHalfHeight = 200; // Half height of gap opening
		
		return [
			// Top gap
			{
				x: newAntiochX,
				y: -300,
				width: gapHalfWidth * 2,
				height: gapHalfHeight * 2,
				clearRadius: 150  // Extra clearance around gap
			},
			// Bottom gap
			{
				x: newAntiochX,
				y: 300,
				width: gapHalfWidth * 2,
				height: gapHalfHeight * 2,
				clearRadius: 150  // Extra clearance around gap
			}
		];
	}
	
	// Generate defensive walls for both sides with gaps for passage
	getDefensiveWalls() {
		const walls = [];
		
		// New Antioch defensive line (1800 units from left edge: -6000 + 1800 = -4200)
		const newAntiochX = -4200;
		const gapSize = 500;  // Size of gaps to pass through (doubled for 2x map)
		const wallThickness = 60;  // Slightly thicker for larger map
		const wallSegmentHeight = 400;  // Doubled for 2x map
		
		// Top wall segment (New Antioch)
		walls.push({
			x: newAntiochX,
			y: -800,
			w: wallThickness,
			h: wallSegmentHeight,
			fill: '#3a2f1a',
			stroke: '#1a1108'
		});
		
		// Middle-top gap at y = -500 to -100 (400 unit gap) - TURRET AT y = -300
		
		// Center wall segment (New Antioch)
		walls.push({
			x: newAntiochX,
			y: 0,
			w: wallThickness,
			h: wallSegmentHeight,
			fill: '#3a2f1a',
			stroke: '#1a1108'
		});
		
		// Middle-bottom gap at y = 100 to 500 (400 unit gap) - TURRET AT y = +300
		
		// Bottom wall segment (New Antioch)
		walls.push({
			x: newAntiochX,
			y: 800,
			w: wallThickness,
			h: wallSegmentHeight,
			fill: '#3a2f1a',
			stroke: '#1a1108'
		});
		
		// Heretic Legions defensive line (1800 units from right edge: +6000 - 1800 = +4200)
		const hereticX = 4200;
		
		// Top wall segment (Heretic)
		walls.push({
			x: hereticX,
			y: -800,
			w: wallThickness,
			h: wallSegmentHeight,
			fill: '#4a1a1a',
			stroke: '#2a0a0a'
		});
		
		// Middle-top gap at y = -500 to -100 (400 unit gap)
		
		// Center wall segment (Heretic)
		walls.push({
			x: hereticX,
			y: 0,
			w: wallThickness,
			h: wallSegmentHeight,
			fill: '#4a1a1a',
			stroke: '#2a0a0a'
		});
		
		// Middle-bottom gap at y = 100 to 500 (400 unit gap)
		
		// Bottom wall segment (Heretic)
		walls.push({
			x: hereticX,
			y: 800,
			w: wallThickness,
			h: wallSegmentHeight,
			fill: '#4a1a1a',
			stroke: '#2a0a0a'
		});
		
		console.log(`[TrenchRaid] Generated ${walls.length} defensive wall segments`);
		return walls;
	}
	
	// Custom loot spawning for trench raid: gold chest on right side (Heretic Legions territory) + brown chests scattered
	computeLootSpawns(environment, rng) {
		try {
			if (!environment) return { chests: [] };
			
			const cfg = this.config.loot;
			const clearance = cfg.clearance;
			const chests = [];
			
			// Define heretic region behind their walls (right side)
			const hereticWallX = 4200;  // Heretic defensive wall
			const mapEdgeX = 6000;      // Right map edge
			const mapMinY = -1500;      // Top map edge
			const mapMaxY = 1500;       // Bottom map edge
			
			// Gold chest spawns randomly in heretic back area with margins
			const goldSpawnMinX = hereticWallX + 300;  // 300 units behind wall
			const goldSpawnMaxX = mapEdgeX - 200;      // 200 units from edge
			const goldSpawnMinY = mapMinY + 100;       // 100 units from top
			const goldSpawnMaxY = mapMaxY - 100;       // 100 units from bottom
			
			const isClear = (x, y, r) => {
				if (!environment.isInsideBounds(x, y, r)) return false;
				if (environment.circleHitsAny && environment.circleHitsAny(x, y, r)) return false;
				return true;
			};
			
			// Try to spawn gold chest in random location in heretic back area
			let finalGoldX = 0;
			let finalGoldY = 0;
			let placed = false;
			const maxTries = cfg.goldChest.fallbackTries || 300;
			
			for (let i = 0; i < maxTries && !placed; i++) {
				const testX = rng.randomFloat(goldSpawnMinX, goldSpawnMaxX);
				const testY = rng.randomFloat(goldSpawnMinY, goldSpawnMaxY);
				
				if (isClear(testX, testY, clearance)) {
					finalGoldX = testX;
					finalGoldY = testY;
					placed = true;
					break;
				}
			}
			
			// Fallback to center of heretic region if no clear spot found
			if (!placed) {
				console.warn('[TrenchRaid] Could not find clear spot for gold chest after', maxTries, 'tries, using fallback position');
				finalGoldX = (goldSpawnMinX + goldSpawnMaxX) / 2;
				finalGoldY = 0;
			}
			
			chests.push({
				id: `${Math.round(finalGoldX)},${Math.round(finalGoldY)}`,
				x: finalGoldX,
				y: finalGoldY,
				variant: 'gold'
			});
			
			console.log(`[TrenchRaid] Gold chest spawned randomly at (${finalGoldX.toFixed(0)}, ${finalGoldY.toFixed(0)}) in heretic back area`);
			
			// 2. Spawn BROWN CHESTS scattered across the entire map including zones
			const brownCount = cfg.brownChestCount || 50;
			const minDistFromSpawn = cfg.minDistanceFromSpawn || 300;
			const minBetween = cfg.minDistanceBetweenChests || 250;
			const triesPerChest = cfg.maxPlacementTries || 100;
			
			// Define spawn boundaries for entire map including zones
			const mapLeftEdge = -6000;
			const mapRightEdge = 6000;
			const newAntiochWallX = -4200;
			
			// Get player spawn position for distance check
			const spawnX = this.config.spawn?.x || -5000;
			const spawnY = this.config.spawn?.y || 0;
			
			const brownChestList = [];
			
			for (let c = 0; c < brownCount; c++) {
				let chestPlaced = false;
				
				for (let t = 0; t < triesPerChest && !chestPlaced; t++) {
					// Spawn anywhere across the entire map width
					const testX = rng.randomFloat(mapLeftEdge + 200, mapRightEdge - 200);
					const testY = rng.randomFloat(mapMinY + 100, mapMaxY - 100);
					
					// Check distance from spawn point
					const dxSpawn = testX - spawnX;
					const dySpawn = testY - spawnY;
					const distFromSpawn = Math.sqrt(dxSpawn * dxSpawn + dySpawn * dySpawn);
					if (distFromSpawn < minDistFromSpawn) continue;
					
					// Check distance from gold chest
					const dxGold = testX - finalGoldX;
					const dyGold = testY - finalGoldY;
					const distFromGold = Math.sqrt(dxGold * dxGold + dyGold * dyGold);
					if (distFromGold < 200) continue;  // Don't spawn too close to gold chest
					
					// Check clearance with environment
					if (!isClear(testX, testY, clearance)) continue;
					
					// Check distance from other brown chests
					let tooClose = false;
					for (let i = 0; i < brownChestList.length; i++) {
						const other = brownChestList[i];
						const dx = testX - other.x;
						const dy = testY - other.y;
						const dist = Math.sqrt(dx * dx + dy * dy);
						if (dist < minBetween) {
							tooClose = true;
							break;
						}
					}
				if (tooClose) continue;
				
				// Randomize drop count: 1/7 chance for 2 drops, otherwise 1 drop (like extraction mode)
				const dropCount = rng.randomFloat(0, 1) < (1 / 7) ? 2 : 1;
				
				// Valid position found
				const brownChest = {
					id: `brown_${Math.round(testX)},${Math.round(testY)}`,
					x: testX,
					y: testY,
					variant: 'brown',
					dropCount: dropCount  // Server will use this for drop generation (1 or 2)
				};
				
				brownChestList.push(brownChest);
				chests.push(brownChest);
				chestPlaced = true;
				}
			}
			
			console.log(`[TrenchRaid] Placed ${brownChestList.length}/${brownCount} brown chests across map`);
			
			return {
				chests: chests,
				goldX: finalGoldX,
				goldY: finalGoldY
			};
			
		} catch (e) {
			console.error('[TrenchRaid] Failed to compute loot spawns:', e);
			return { chests: [] };
		}
	}
	
	// Spawn extraction zone on LEFT side (New Antioch) - appears after artifact pickup
	computeExtractionZone(environment, rng) {
		if (!this.config.extraction) {
			console.warn('[TrenchRaid] No extraction config found');
			return null;
		}
		
		const ex = this.config.extraction;
		console.log(`[TrenchRaid] Creating extraction zone at (${ex.x}, ${ex.y}) with radius ${ex.radius}`);
		
		return {
			x: ex.x,       // -2500 (left side)
			y: ex.y,       // 0 (center)
			radius: ex.radius  // 300
		};
	}
	
	// Spawn Artillery Witch near the golden chest so she's within attack range
	computeBossSpawn(environment, rng, goldX, goldY, extractionX, extractionY, refPlayerX, refPlayerY) {
		try {
			const bossRadius = 78;
			
			// Artillery Witch effective range is ~1500 units
			// Spawn her 600-900 units from the gold chest for good engagement
			const minDistFromChest = 600;
			const maxDistFromChest = 900;
			const maxTries = 200;
			
			// Try to spawn near the gold chest but clear of obstacles
			for (let i = 0; i < maxTries; i++) {
				const angle = rng.randomFloat(0, Math.PI * 2);
				const dist = rng.randomFloat(minDistFromChest, maxDistFromChest);
				const testX = goldX + Math.cos(angle) * dist;
				const testY = goldY + Math.sin(angle) * dist;
				
				// Check if position is valid
				if (!environment.isInsideBounds(testX, testY, bossRadius)) continue;
				if (environment.circleHitsAny && environment.circleHitsAny(testX, testY, bossRadius)) continue;
				
				// Valid position found
				console.log(`[TrenchRaid] Artillery Witch spawn: (${testX.toFixed(0)}, ${testY.toFixed(0)}) - ${dist.toFixed(0)} units from artifact`);
				return { x: testX, y: testY };
			}
			
			// Fallback: spawn directly near gold chest if no clear spot found
			console.warn('[TrenchRaid] Could not find clear boss spawn near chest, using fallback position');
			return {
				x: goldX + 700,
				y: goldY
			};
		} catch (e) {
			console.error('[TrenchRaid] Failed to compute boss spawn:', e);
			return null;
		}
	}
	
	// Override player spawn to place on LEFT side (New Antioch spawn)
	getPlayerSpawnPosition(environment, rng) {
		if (!this.config.spawn) {
			console.warn('[TrenchRaid] No spawn config found, using default');
			return { x: 0, y: 0 };
		}
		
		const spawn = this.config.spawn;
		// Add some randomness within spawn area
		const offsetX = rng.randomFloat(-spawn.radius, spawn.radius);
		const offsetY = rng.randomFloat(-spawn.radius, spawn.radius);
		
		const spawnX = spawn.x + offsetX;  // Around -2500
		const spawnY = spawn.y + offsetY;  // Around 0
		
		console.log(`[TrenchRaid] Player spawn: (${spawnX.toFixed(0)}, ${spawnY.toFixed(0)})`);
		
		return {
			x: spawnX,
			y: spawnY
		};
	}
}

module.exports = TrenchRaidMode;

