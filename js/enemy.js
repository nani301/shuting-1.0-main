/*==============================================================================
Init
==============================================================================*/
$.Enemy = function( opt ) {
	// set always and optional
	for( var k in opt ) {
		this[k] = opt[k];
	}

	// set optional and defaults
	this.lightness = $.util.isset( this.lightness ) ? this.lightness : 50;
	this.saturation = $.util.isset( this.saturation ) ? this.saturation : 100;
	this.setup = this.setup || function(){};
	this.death = this.death || function(){};

	// set same for all objects
	this.index = $.indexGlobal++;
	this.inView = this.hitFlag = this.vx = this.vy = 0;
	this.lifeMax = opt.life;
	this.fillStyle ='hsla(' + this.hue + ', ' + this.saturation + '%, ' + this.lightness + '%, 0.1)';
	this.strokeStyle = 'hsla(' + this.hue + ', ' + this.saturation + '%, ' + this.lightness + '%, 1)';
	/*==============================================================================
	Run Setup
	==============================================================================*/
	this.setup();

	/*==============================================================================
	Adjust Level Offset Difficulties
	==============================================================================*/
	if( $.levelDiffOffset > 0 ){
		this.life += $.levelDiffOffset * 0.25;
		this.lifeMax = this.life;
		this.speed += Math.min( $.hero.vmax, $.levelDiffOffset * 0.25 );
		this.value += $.levelDiffOffset * 5;
	}
};

/*==============================================================================
Update
==============================================================================*/
$.Enemy.prototype.update = function( i ) {
	/*==============================================================================
	Apply Behavior
	==============================================================================*/
	this.behavior();

	/*==============================================================================
	Apply Forces
	==============================================================================*/
	var friction = 1;
	var driftX = 0;
	var driftY = 0;
	if ($.gravityZones) {
		for (var k = 0; k < $.gravityZones.length; k++) {
			var zone = $.gravityZones[k];
			var dist = $.util.distance(this.x, this.y, zone.x, zone.y);
			if (zone.type === 'VOID') {
				if (dist < zone.radius) {
					if (this.typeString === 'DRIFTER') {
						friction = 3; // 3x speed!
						this.inVoid = true; // Track for coin bonus
					} else {
						friction = 0.3; // Can barely steer
						driftX += Math.cos($.tick / 20 + this.index) * 1.5;
						driftY += Math.sin($.tick / 20 + this.index) * 1.5;
					}
				}
			} else if (zone.type === 'PULL') {
				if (dist < zone.radius && this.typeString !== 'ANCHOR') {
					var dir = Math.atan2(zone.y - this.y, zone.x - this.x);
					driftX += Math.cos(dir) * 0.2;
					driftY += Math.sin(dir) * 0.2;
				}
			}
		}
	}
	this.x += (this.vx * friction + driftX) * $.dt;
	this.y += (this.vy * friction + driftY) * $.dt;

	/*==============================================================================
	Lock Bounds
	==============================================================================*/
	if( this.lockBounds && !$.util.arcInRect( this.x, this.y, this.radius + 10, 0, 0, $.ww, $.wh ) ) {
		$.enemies.splice( i, 1 );
	}

	/*==============================================================================
	Update View
	==============================================================================*/
	if( $.util.arcInRect( this.x, this.y, this.radius, -$.screen.x, -$.screen.y, $.cw, $.ch ) ) {
		this.inView = 1;
	} else {
		this.inView = 0;
	}
};

/*==============================================================================
Receive Damage
==============================================================================*/
$.Enemy.prototype.receiveDamage = function( i, val ) {
	if (this.typeString === 'VOID_HERALD' && this.phase === 1) {
		var validZones = this.zonesSpawned.filter(function(z) { return z.hp > 0; });
		var immune = false;
		for (var z = 0; z < validZones.length; z++) {
			if ($.util.distance(this.x, this.y, validZones[z].x, validZones[z].y) <= validZones[z].radius) {
				immune = true;
			}
		}
		if (immune) {
			this.hitFlag = 5;
			return;
		}
	}

	if( this.inView ) {
		$.audio.play( 'hit' );		
	}
	this.life -= val;
	this.hitFlag = 10;
	if( this.life <= 0 ) {
		if( this.inView ) {						
			$.explosions.push( new $.Explosion( {
				x: this.x,
				y: this.y,
				radius: this.radius,
				hue: this.hue,
				saturation: this.saturation
			} ) );
			$.particleEmitters.push( new $.ParticleEmitter( {
				x: this.x,
				y: this.y,
				count: 10,
				spawnRange: this.radius,
				friction: 0.85,
				minSpeed: 5,
				maxSpeed: 20,
				minDirection: 0,
				maxDirection: $.twopi,
				hue: this.hue,
				saturation: this.saturation
			} ) );
			$.textPops.push( new $.TextPop( {
				x: this.x,
				y: this.y,
				value: this.value,
				hue: this.hue,
				saturation: this.saturation,
				lightness: 60
			} ) );			
			$.rumble.level = 6;
		}
		if (this.death) {
			this.death();
		}
		
		var coinValue = Math.ceil(this.value / 10);
		if (this.typeString === 'DRIFTER' && this.inVoid) {
			coinValue *= 5; // Risk/Reward
		}

		if (coinValue > 0 && $.coins) {
			$.coins.push(new $.Coin({
				x: this.x,
				y: this.y,
				value: coinValue
			}));
		}

		$.spawnPowerup( this.x, this.y );
		$.score += this.value;
		$.level.kills++;
		$.kills++;
		$.enemies.splice( i, 1 );
	} 
};

/*==============================================================================
Render Health
==============================================================================*/
$.Enemy.prototype.renderHealth = function( i ) {
	if( this.inView && this.life > 0 && this.life < this.lifeMax ) {
		$.ctxmg.fillStyle = 'hsla(0, 0%, 0%, 0.75)';
		$.ctxmg.fillRect( this.x - this.radius, this.y - this.radius - 6, this.radius * 2, 3 );
		$.ctxmg.fillStyle = 'hsla(' + ( this.life / this.lifeMax ) * 120 + ', 100%, 50%, 0.75)';	
		$.ctxmg.fillRect( this.x - this.radius, this.y - this.radius - 6, ( this.radius * 2 ) * ( this.life / this.lifeMax ), 3 );
	}
};

/*==============================================================================
Render
==============================================================================*/
$.Enemy.prototype.render = function( i ) {
	if( this.inView ) {
		var mod = $.enemyOffsetMod / 6;
		var drawRadius = this.radius;
		if (this.hitFlag > 0) {
			drawRadius = this.radius * (1 + this.hitFlag / 15);
		}
		
		$.util.fillCircle( $.ctxmg, this.x, this.y, drawRadius, this.fillStyle );
		$.util.strokeCircle( $.ctxmg, this.x, this.y, drawRadius / 4 + Math.cos( mod ) * drawRadius / 4, this.strokeStyle, 1.5 );
		$.util.strokeCircle( $.ctxmg, this.x, this.y, drawRadius - 0.5, this.strokeStyle, 1 );
		
		$.ctxmg.strokeStyle = this.strokeStyle;
		$.ctxmg.lineWidth = 4;
		$.ctxmg.beginPath();
		$.ctxmg.arc( this.x, this.y, drawRadius - 0.5, mod + $.pi, mod + $.pi + $.pi / 2 );		
		$.ctxmg.stroke();
		$.ctxmg.beginPath();
		$.ctxmg.arc( this.x, this.y, drawRadius - 0.5, mod, mod + $.pi / 2 );		
		$.ctxmg.stroke();

		if( $.slow) {
			$.util.fillCircle( $.ctxmg, this.x, this.y, drawRadius, 'hsla(' + $.util.rand( 160, 220 ) + ', 100%, 50%, 0.25)' );
		} 
		if( this.hitFlag > 0 ) {
			this.hitFlag -= $.dt;
			$.util.fillCircle( $.ctxmg, this.x, this.y, drawRadius, 'hsla(' + this.hue + ', ' + this.saturation + '%, 75%, ' + this.hitFlag / 10 + ')' );
			$.util.strokeCircle( $.ctxmg, this.x, this.y, drawRadius, 'hsla(' + this.hue + ', ' + this.saturation + '%, ' + $.util.rand( 60, 90) + '%, ' + this.hitFlag / 10 + ')', $.util.rand( 1, 10) );	
		}
		this.renderHealth();
	}
};
