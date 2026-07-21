/*==============================================================================
Init
==============================================================================*/
$.Bullet = function( opt ) {
	for( var k in opt ) {
		this[k] = opt[k];
	}
	this.enemiesHit = [];
	this.inView = 0;
	$.particleEmitters.push( new $.ParticleEmitter( {
		x: this.x,
		y: this.y,
		count: 1,
		spawnRange: 1,
		friction: 0.75,
		minSpeed: 2,
		maxSpeed: 10,
		minDirection: 0,
		maxDirection: $.twopi,
		hue: 0,
		saturation: 0
	} ) );
};

/*==============================================================================
Update
==============================================================================*/
$.Bullet.prototype.update = function( i ) {
	/*==============================================================================
	Apply Forces
	==============================================================================*/
	var oldY = this.y;
	this.x += Math.cos( this.direction ) * ( this.speed * $.dt );
	this.y += Math.sin( this.direction ) * ( this.speed * $.dt );
	
	if ($.gravityZones) {
		for (var k = 0; k < $.gravityZones.length; k++) {
			var zone = $.gravityZones[k];
			if (zone.type === 'WALL') {
				if ((oldY <= zone.y && this.y > zone.y) || (oldY >= zone.y && this.y < zone.y)) {
					// Bounce y
					var vx = Math.cos(this.direction) * this.speed;
					var vy = -Math.sin(this.direction) * this.speed;
					this.direction = Math.atan2(vy, vx);
				}
			} else if (zone.type === 'PULL') {
				var dist = $.util.distance(this.x, this.y, zone.x, zone.y);
				if (dist < zone.radius) {
					var targetDir = Math.atan2(zone.y - this.y, zone.x - this.x);
					var angleDiff = targetDir - this.direction;
					while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
					while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
					this.direction += angleDiff * 0.05 * $.dt;
				}
			}
		}
	}
	
	this.ex = this.x - Math.cos( this.direction ) * this.size;
	this.ey = this.y - Math.sin( this.direction ) * this.size;

	/*==============================================================================
	Check Collisions
	==============================================================================*/
	var ei = $.enemies.length;
	while( ei-- ) {
		var enemy = $.enemies[ ei ];
		if( $.util.distance( this.x, this.y, enemy.x, enemy.y ) <= enemy.radius ) {
			if( this.enemiesHit.indexOf( enemy.index ) == -1 ){
				$.particleEmitters.push( new $.ParticleEmitter( {
					x: this.x,
					y: this.y,
					count: Math.floor( $.util.rand( 1, 4 ) ),
					spawnRange: 0,
					friction: 0.85,
					minSpeed: 5,
					maxSpeed: 12,
					minDirection: ( this.direction - $.pi ) - $.pi / 5,
					maxDirection: ( this.direction - $.pi ) + $.pi / 5,
					hue: enemy.hue
				} ) );

				this.enemiesHit.push( enemy.index );
				enemy.receiveDamage( ei, this.damage );

				if( this.enemiesHit.length > 3 ) {
					$.bullets.splice( i, 1 );
				}						
			}
			if( !this.piercing ) {
				$.bullets.splice( i, 1 );
			}
		}
	}

	if ($.gravityZones) {
		var zi = $.gravityZones.length;
		while( zi-- ) {
			var zone = $.gravityZones[ zi ];
			if( zone.hp > 0 && $.util.distance( this.x, this.y, zone.x, zone.y ) <= zone.radius ) {
				$.particleEmitters.push( new $.ParticleEmitter( {
					x: this.x,
					y: this.y,
					count: Math.floor( $.util.rand( 1, 4 ) ),
					spawnRange: 0,
					friction: 0.85,
					minSpeed: 5,
					maxSpeed: 12,
					minDirection: ( this.direction - $.pi ) - $.pi / 5,
					maxDirection: ( this.direction - $.pi ) + $.pi / 5,
					hue: zone.hue
				} ) );

				zone.receiveDamage( this.damage, zi );

				if( !this.piercing ) {
					$.bullets.splice( i, 1 );
					break; 
				}
			}
		}
	}

	/*==============================================================================
	Lock Bounds
	==============================================================================*/
	if( !$.util.pointInRect( this.ex, this.ey, 0, 0, $.ww, $.wh ) ) {
		$.bullets.splice( i, 1 );
	}

	/*==============================================================================
	Update View
	==============================================================================*/
	if( $.util.pointInRect( this.ex, this.ey, -$.screen.x, -$.screen.y, $.cw, $.ch ) ) {
		this.inView = 1;
	} else {
		this.inView = 0;
	}
};

/*==============================================================================
Render
==============================================================================*/
$.Bullet.prototype.render = function( i ) {
	if( this.inView ) {
		$.ctxmg.beginPath();
		$.ctxmg.moveTo( this.x, this.y );
		$.ctxmg.lineTo( this.ex, this.ey );
		$.ctxmg.lineWidth = this.lineWidth;		
		$.ctxmg.strokeStyle = this.strokeStyle;
		$.ctxmg.stroke();
	}
};
