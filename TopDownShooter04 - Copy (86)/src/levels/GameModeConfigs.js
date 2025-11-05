// Game Mode Configuration System
// Defines gameplay rules and parameters for each game mode
// All three modes start with identical values (current game behavior)

class GameModeConfigs {
	static configs = {
		test: {
			name: 'Test Level',
			
			// Enemy spawn configuration (from _computeEnemySpawns)
			enemies: {
				totalCount: 800,
				enemyRadius: 26,
				triesPerEnemy: 40,
				maxRange: 10000,
				safeZoneHalfSize: 750,
				
			// Type distribution (must sum to 1.0)
			typeRatios: {
				boomer: 0,
				projectile: 0.10,  // 10% - Ranged threat (learn to dodge)
				licker: 0,
				wallguy: 0,
				basic: 0.90        // 90% - Core enemy
			},
				
				// Enemy stats by type (from enemy initialization)
				stats: {
					boomer: {
						radius: 32,
						speedMul: 1.25,
						healthMax: 220,
						preferContact: true,
						avoidObstaclesAggressively: true,
						preferOpenSpaces: true
					},
					projectile: {
						radius: 26,
						speedMul: 1.0,
						healthMax: 100,
						preferContact: false,
						tacticMode: 'kite',
						tacticDuration: { min: 5, max: 10 }
					},
				licker: {
					radius: 26,
					speedMul: 1.0,
					healthMax: 100,
					preferContact: true
				},
				bigboy: {
					radius: 80,
					speedMul: 0.7,
					healthMax: 880,
					preferContact: true,
					avoidObstaclesAggressively: true,
					dashRange: 400,
					dashDistance: 300,
					dashDuration: 0.3,
					dashWindupDuration: 0.8,
					dashCooldown: 0,
					dashWindup: 0,
					isDashing: false
				},
			wallguy: {
				radius: 28,
				speedMul: 0.8,
				healthMax: 300,
				preferContact: true,
				rotationSpeed: Math.PI / 4.3, // ~42° per second (30% slower than original 60°/s)
				shieldWidth: 80,
				shieldDepth: 20,
				attackInterval: 3.0,
				attackRange: 600
			},
				basic: {
					radius: 26,
					speedMul: 1.0,
					healthMax: 100,
					preferContact: true
				}
			}
		},
		
	// Loot spawn configuration (from _computeLevelSpawns)
	loot: {
		clearance: 28,
			
			goldChest: {
				preferredPosition: { x: 200, y: 150 },
				fallbackSearchRadius: { min: 100, max: 400 },
				fallbackTries: 300,
				dropCount: 10  // Gold chest drop count (from server.js line 454 equivalent)
			},
			
			brownChest: {
				spawnNearGold: true,
				distanceFromGold: { min: 120, max: 180 },
				additionalDistance: 180,
				tries: 200,
				dropCount: 10  // Brown chest drop count (from server.js line 454)
			}
		},
			
			// NPC spawn configuration (from _computeLevelSpawns)
			npcs: {
				types: ['NPC_A', 'NPC_B'],
				radius: 24,
				maxDistanceFromGold: 500,
				tries: 700,
				minDistanceFromChest: 6,
				minDistanceFromOtherNPC: 6
			},
			
			// Timer configuration (from GameRoom constructor)
			timers: {
				ready: 10.0,
				extraction: 10.0
			}
		},
		
extraction: {
	name: 'Extraction',
	
	// Same enemies as test mode
	enemies: {
		totalCount: 800,
		enemyRadius: 26,
		triesPerEnemy: 40,
		maxRange: 10000,
		safeZoneHalfSize: 750,
		
		typeRatios: {
			boomer: 0,
			projectile: 0.10,
			licker: 0,
			wallguy: 0,
			basic: 0.90
		},
		
		stats: {
			boomer: {
				radius: 32,
				speedMul: 1.25,
				healthMax: 220,
				preferContact: true,
				avoidObstaclesAggressively: true,
				preferOpenSpaces: true
			},
			projectile: {
				radius: 26,
				speedMul: 1.0,
				healthMax: 100,
				preferContact: false,
				tacticMode: 'kite',
				tacticDuration: { min: 5, max: 10 }
			},
			licker: {
				radius: 26,
				speedMul: 1.0,
				healthMax: 100,
				preferContact: true
			},
			bigboy: {
				radius: 80,
				speedMul: 0.7,
				healthMax: 880,
				preferContact: true,
				avoidObstaclesAggressively: true,
				dashRange: 400,
				dashDistance: 300,
				dashDuration: 0.3,
				dashWindupDuration: 0.8,
				dashCooldown: 0,
				dashWindup: 0,
				isDashing: false
			},
			wallguy: {
				radius: 28,
				speedMul: 0.8,
				healthMax: 300,
				preferContact: true,
				rotationSpeed: Math.PI / 3, // 60° per second
				shieldWidth: 80,
				shieldDepth: 20,
				attackInterval: 2.5, // Melee attack every 2.5 seconds
				attackRange: 150 // Melee range (was 600 for projectiles)
			},
			basic: {
				radius: 26,
				speedMul: 1.0,
				healthMax: 100,
				preferContact: true
			}
		},
		
		// Currency drop rates per enemy type
		dropRates: {
				boomer: {
					ducats: { chance: 0.5, min: 5, max: 15 },
					bloodMarkers: { chance: 0.5, min: 1, max: 3 }
				},
				projectile: {
					ducats: { chance: 0.5, min: 3, max: 10 },
					bloodMarkers: { chance: 0.5, min: 1, max: 2 }
				},
				licker: {
					ducats: { chance: 0.5, min: 3, max: 10 },
					bloodMarkers: { chance: 0.5, min: 1, max: 2 }
				},
				bigboy: {
					ducats: { chance: 0.6, min: 8, max: 20 },
					bloodMarkers: { chance: 0.6, min: 2, max: 4 }
				},
				basic: {
					ducats: { chance: 0.5, min: 2, max: 8 },
					bloodMarkers: { chance: 0.5, min: 1, max: 1 }
				},
				boss: {
					ducats: { chance: 1.0, min: 50, max: 100 },
					bloodMarkers: { chance: 1.0, min: 10, max: 20 }
				}
			}
		},
		
		// CUSTOM: 1 gold chest (artifact) + 200 brown chests (loot) scattered across map
		loot: {
			clearance: 28,
			
			// Gold chest for artifact (required for extraction objective)
			goldChest: {
				preferredPosition: { x: 200, y: 150 },
				fallbackSearchRadius: { min: 100, max: 400 },
				fallbackTries: 300,
				dropCount: 0  // Gold chest spawns artifact, not loot drops
			},
			
		// 150 brown chests scattered across map
		brownChestCount: 150,         // Spawn 150 brown chests total
		brownChestDropCount: 2,       // 2 items per chest (instead of 10) - NOTE: actual drop count randomized per chest
			
			// Spread chests across the map
			minDistanceFromSpawn: 500,    // Don't spawn too close to spawn
			maxDistanceFromSpawn: 8000,   // Spread across map
			minDistanceBetweenChests: 150, // Avoid clustering (reduced for more chests)
			maxPlacementTries: 100        // Per chest placement attempts
		},
			
		npcs: {
			types: ['NPC_A', 'NPC_B'],
			radius: 24,
			maxDistanceFromGold: 500,
			tries: 700,
			minDistanceFromChest: 6,
			minDistanceFromOtherNPC: 6
		},
		
		// Phase timer configuration for extraction mode
		phases: {
			search: {
				name: 'Search',
				duration: 180  // 3 minutes (countdown)
			},
			guard: {
				name: 'Guard',
				duration: 60  // 1 minute (countdown)
			},
			waves: [
				{ duration: 180, label: 'Wave 1' },   // 3:00 count-up
				{ duration: 180, label: 'Wave 2' },
				{ duration: 180, label: 'Wave 3' },
				{ duration: Infinity, label: 'Wave 4' } // infinite (keep counting up)
			]
		},
		
		// Phase-based horde spawning configuration
		hordeSpawning: {
			search: {
				enabled: true,
				intervalMin: 30000,      // 30s minimum between hordes
				intervalMax: 45000,      // 45s maximum between hordes
				perPlayerHordes: true,   // Spawn separate hordes targeting each player
				difficulty: { min: 1, max: 2 },  // Difficulty 1-2: basics and projectiles only
				targetEnemyCount: { min: 15, max: 25 }  // Total on-screen enemies to maintain
			},
			guard: {
				enabled: true,
				intervalMin: 15000,      // 15s minimum
				intervalMax: 25000,      // 25s maximum
				perPlayerHordes: false,  // Target chest area instead
				difficulty: { min: 3, max: 4 },  // Difficulty 3-4: boomers introduced, but no lickers/bigboys yet
				targetEnemyCount: { min: 30, max: 40 }
			},
			onChestOpen: {
				enabled: true,
				spawnCount: 2,           // Spawn 2 hordes when chest is opened
				difficulty: 5
			},
			onExtractionStart: {
				enabled: true,
				normalOnly: true,        // Only trigger for normal extraction, not heretic
				waves: [
					{ difficulty: 5, count: 1, delay: 0 },       // Immediate: 1 horde diff 5
					{ difficulty: 5, count: 1, delay: 15000 },   // After 15s: 1 horde diff 5
					{ difficulty: 6, count: 1, delay: 15000 }    // After another 15s: 1 horde diff 6
				]
				// Total: 2x diff 5, 1x diff 6 spawned over 30 seconds during extraction
			},
			waves: [
				{ enabled: true, difficulty: { min: 2, max: 3 }, intervalMin: 20000, intervalMax: 35000, targetEnemyCount: { min: 40, max: 60 } },  // Wave 1
				{ enabled: true, difficulty: { min: 3, max: 5 }, intervalMin: 18000, intervalMax: 30000, targetEnemyCount: { min: 50, max: 70 } },  // Wave 2
				{ enabled: true, difficulty: { min: 4, max: 6 }, intervalMin: 15000, intervalMax: 25000, targetEnemyCount: { min: 60, max: 80 } },  // Wave 3
				{ enabled: true, difficulty: { min: 5, max: 7 }, intervalMin: 12000, intervalMax: 20000, targetEnemyCount: { min: 70, max: 90 } }   // Wave 4+
			]
		},
		
		timers: {
			ready: 10.0,
			extraction: 60.0
		}
	},
		
	payload: {
		name: 'Payload Escort',
		
		// IDENTICAL to test for now
		enemies: {
			totalCount: 800,
			enemyRadius: 26,
			triesPerEnemy: 40,
			maxRange: 10000,
			safeZoneHalfSize: 750,
			
			typeRatios: {
				boomer: 0,
				projectile: 0.10,
				licker: 0,
				wallguy: 0,
				basic: 0.90
			},
			
		stats: {
			boomer: {
				radius: 32,
				speedMul: 1.25,
				healthMax: 220,
				preferContact: true,
				avoidObstaclesAggressively: true,
				preferOpenSpaces: true
			},
			projectile: {
				radius: 26,
				speedMul: 1.0,
				healthMax: 100,
				preferContact: false,
				tacticMode: 'kite',
				tacticDuration: { min: 5, max: 10 }
			},
			licker: {
				radius: 26,
				speedMul: 1.0,
				healthMax: 100,
				preferContact: true
			},
			bigboy: {
				radius: 80,
				speedMul: 0.7,
				healthMax: 880,
				preferContact: true,
				avoidObstaclesAggressively: true,
				dashRange: 400,
				dashDistance: 300,
				dashDuration: 0.3,
				dashWindupDuration: 0.8,
				dashCooldown: 0,
				dashWindup: 0,
				isDashing: false
			},
			wallguy: {
				radius: 28,
				speedMul: 0.8,
				healthMax: 300,
				preferContact: true,
				rotationSpeed: Math.PI / 3, // 60° per second
				shieldWidth: 80,
				shieldDepth: 20,
				attackInterval: 2.5, // Melee attack every 2.5 seconds
				attackRange: 150 // Melee range (was 600 for projectiles)
			},
			basic: {
				radius: 26,
				speedMul: 1.0,
				healthMax: 100,
				preferContact: true
			}
		},
		
		// Currency drop rates per enemy type
		dropRates: {
				boomer: {
					ducats: { chance: 0.5, min: 5, max: 15 },
					bloodMarkers: { chance: 0.5, min: 1, max: 3 }
				},
				projectile: {
					ducats: { chance: 0.5, min: 3, max: 10 },
					bloodMarkers: { chance: 0.5, min: 1, max: 2 }
				},
				licker: {
					ducats: { chance: 0.5, min: 3, max: 10 },
					bloodMarkers: { chance: 0.5, min: 1, max: 2 }
				},
				bigboy: {
					ducats: { chance: 0.6, min: 8, max: 20 },
					bloodMarkers: { chance: 0.6, min: 2, max: 4 }
				},
				basic: {
					ducats: { chance: 0.5, min: 2, max: 8 },
					bloodMarkers: { chance: 0.5, min: 1, max: 1 }
				},
				boss: {
					ducats: { chance: 1.0, min: 50, max: 100 },
					bloodMarkers: { chance: 1.0, min: 10, max: 20 }
				}
			}
		},
		
	loot: {
			clearance: 28,
			
			goldChest: {
				preferredPosition: { x: 200, y: 150 },
				fallbackSearchRadius: { min: 100, max: 400 },
				fallbackTries: 300,
				dropCount: 10  // Gold chest drop count
			},
			
			brownChest: {
				spawnNearGold: true,
				distanceFromGold: { min: 120, max: 180 },
				additionalDistance: 180,
				tries: 200,
				dropCount: 10  // Brown chest drop count
			}
		},
		
		npcs: {
			types: ['NPC_A', 'NPC_B'],
			radius: 24,
			maxDistanceFromGold: 500,
			tries: 700,
			minDistanceFromChest: 6,
			minDistanceFromOtherNPC: 6
		},
		
		timers: {
			ready: 10.0,
			extraction: 10.0
		}
	},
	
	trenchraid: {
		name: 'Trench Raid',
		
		// Ambient spawning configuration - disabled for controlled enemy count
		ambient: {
			enabled: false  // Disable ambient spawner to prevent enemies spawning outside battlefield
		},
		
		// Spawn configuration for rectangular map (2x larger)
		spawn: {
			side: 'left',  // Players spawn on New Antioch side (left)
			x: -5000,      // Behind the New Antioch wall at -4200 (safe zone)
			y: 0,          // Center vertically
			radius: 300    // Spawn area size (increased for more spread)
		},
		
		// Extraction zone configuration - win by returning to New Antioch (left side)
		extraction: {
			side: 'left',  // Win by returning to New Antioch (left side)
			x: -5000,      // Behind the New Antioch wall at -4200 (safe zone)
			y: 0,          // Center vertically
			radius: 400    // Extraction zone size (larger for easier extraction)
		},
		
		// Minimal enemy count for testing (half of previous)
		enemies: {
			totalCount: 8,     // Half of 15 for larger map
			enemyRadius: 26,
			triesPerEnemy: 40,
			maxRange: 5600,    // Doubled for 2x larger map (was 2800)
			safeZoneHalfSize: 1200,  // Protects entire New Antioch area behind wall (-6000 to -4200)
			avoidZone: {
				enabled: true,
				x: -5000,        // Center of New Antioch safe zone
				y: 0,
				radius: 1500,    // Enemies try to avoid this area
				strength: 0.7    // 70% chance to avoid when pathfinding
			},
			
			typeRatios: {
				boomer: 0,
				projectile: 0.10,
				licker: 0,
				wallguy: 0,
				basic: 0.90
			},
			
			stats: {
				boomer: {
					radius: 32,
					speedMul: 1.25,
					healthMax: 220,
					preferContact: true,
					avoidObstaclesAggressively: true,
					preferOpenSpaces: true
				},
				projectile: {
					radius: 26,
					speedMul: 1.0,
					healthMax: 100,
					preferContact: false,
					tacticMode: 'kite',
					tacticDuration: { min: 5, max: 10 }
				},
				licker: {
					radius: 26,
					speedMul: 1.0,
					healthMax: 100,
					preferContact: true
				},
				bigboy: {
					radius: 80,
					speedMul: 0.7,
					healthMax: 880,
					preferContact: true,
					avoidObstaclesAggressively: true,
					dashRange: 400,
					dashDistance: 300,
					dashDuration: 0.3,
					dashWindupDuration: 0.8,
					dashCooldown: 0,
					dashWindup: 0,
					isDashing: false
				},
				wallguy: {
					radius: 28,
					speedMul: 0.8,
					healthMax: 300,
					preferContact: true,
					rotationSpeed: Math.PI / 4.3,
					shieldWidth: 80,
					shieldDepth: 20,
					attackInterval: 3.0,
					attackRange: 600
				},
			basic: {
				radius: 26,
				speedMul: 1.0,
				healthMax: 100,
				preferContact: true
			}
		},
		
		// Currency drop rates per enemy type (same as extraction mode)
		dropRates: {
			boomer: {
				ducats: { chance: 0.5, min: 5, max: 15 },
				bloodMarkers: { chance: 0.5, min: 1, max: 3 }
			},
			projectile: {
				ducats: { chance: 0.5, min: 3, max: 10 },
				bloodMarkers: { chance: 0.5, min: 1, max: 2 }
			},
			licker: {
				ducats: { chance: 0.5, min: 3, max: 10 },
				bloodMarkers: { chance: 0.5, min: 1, max: 2 }
			},
			bigboy: {
				ducats: { chance: 0.6, min: 8, max: 20 },
				bloodMarkers: { chance: 0.6, min: 2, max: 4 }
			},
			basic: {
				ducats: { chance: 0.5, min: 2, max: 8 },
				bloodMarkers: { chance: 0.5, min: 1, max: 1 }
			},
			boss: {
				ducats: { chance: 1.0, min: 50, max: 100 },
				bloodMarkers: { chance: 1.0, min: 10, max: 20 }
			}
		}
	},
	
	loot: {
		clearance: 28,
		
		// Gold chest spawns on RIGHT side (Heretic Legions territory)
		goldChest: {
				preferredPosition: { x: 5000, y: 0 },  // Deep in Heretic territory (right side)
				fallbackSearchRadius: { min: 100, max: 300 },
				fallbackTries: 300,
				dropCount: 0  // Gold chest spawns artifact, not loot drops
			},
			
		// Brown chests scattered across the battlefield and inside both zones
		brownChestCount: 25,  // Regular brown chests scattered across map (reduced from 50)
		brownChestDropCount: 2,
		minDistanceFromSpawn: 300,  // Allow closer to spawn for zone coverage
			maxDistanceFromSpawn: 11000,  // Cover entire map width
			minDistanceBetweenChests: 250,  // Prevent clustering
			maxPlacementTries: 100
		},
		
		npcs: {
			types: ['NPC_A', 'NPC_B'],
			radius: 24,
			maxDistanceFromGold: 500,
			tries: 700,
			minDistanceFromChest: 6,
			minDistanceFromOtherNPC: 6
		},
		
		timers: {
			ready: 10.0,
			extraction: 120.0  // 2 minutes to open chest
		}
	}
};

static get(modeType) {
		return this.configs[modeType] || this.configs.test;
	}

	static exists(modeType) {
		return !!this.configs[modeType];
	}
}

// Export for both browser and Node.js
if (typeof module !== 'undefined' && module.exports) {
	module.exports = GameModeConfigs;
} else {
	window.GameModeConfigs = GameModeConfigs;
}

