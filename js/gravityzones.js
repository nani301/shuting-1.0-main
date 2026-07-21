/*==============================================================================
Gravity Zones
==============================================================================*/
$.GravityZone = function( opt ) {
	for( var k in opt ) {
		this[k] = opt[k];
	}
	this.type = this.type || 'VOID';
	this.x = this.x || $.ww / 2;
	this.y = this.y || $.wh / 2;
	this.radius = this.radius || 200;
	this.life = this.life || 600; // Lifespan in ticks
	this.maxLife = this.life;
	this.hp = this.hp || 0;
	this.maxHp = this.hp;
	this.hitFlag = 0;
	
	if (this.type === 'VOID') this.hue = 280; // Purple
	else if (this.type === 'PULL') this.hue = 220; // Blue
	else if (this.type === 'FLIP') this.hue = 40; // Orange
	else if (this.type === 'WALL') this.hue = 180; // Cyan
};

$.GravityZone.prototype.update = function( i ) {
	if (this.life < 9999999) { // Don't decay permanent zones
		this.life -= $.dt;
	}
	if (this.hitFlag > 0) {
		this.hitFlag -= $.dt;
	}
	if (this.life <= 0) {
		$.gravityZones.splice(i, 1);
	}
};

$.GravityZone.prototype.receiveDamage = function( damage, i ) {
	this.hp -= damage;
	this.hitFlag = 10;
	if( this.hp <= 0 ) {
		$.gravityZones.splice(i, 1);
		$.explosions.push( new $.Explosion( {
			x: this.x,
			y: this.y,
			radius: 100,
			hue: this.hue,
			saturation: 100
		} ) );
		$.audio.play('explosion');
	}
};

$.GravityZone.prototype.render = function( i ) {
	var opacity = (this.life / this.maxLife) * 0.2;
	
	// Pulsing effect based on tick
	var pulse = Math.sin($.tick / 10) * 0.05;
	
	$.ctxmg.beginPath();
	if (this.type === 'WALL') {
		// A line across the arena
		$.ctxmg.moveTo(0, this.y);
		$.ctxmg.lineTo($.ww, this.y);
	} else {
		$.ctxmg.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
	}
	
	$.ctxmg.fillStyle = 'hsla(' + this.hue + ', 100%, 50%, ' + Math.max(0, opacity + pulse) + ')';
	if (this.hitFlag > 0) {
		$.ctxmg.fillStyle = '#fff';
	}
	$.ctxmg.fill();
	
	$.ctxmg.lineWidth = 2;
	$.ctxmg.strokeStyle = 'hsla(' + this.hue + ', 100%, 70%, ' + Math.max(0, opacity * 2 + pulse) + ')';
	$.ctxmg.stroke();

	// Render Health Bar
	if (this.hp > 0 && this.maxHp > 0) {
		$.ctxmg.fillStyle = 'hsla(0, 0%, 0%, 0.75)';
		$.ctxmg.fillRect( this.x - 20, this.y - 20, 40, 4 );
		$.ctxmg.fillStyle = 'hsla(' + this.hue + ', 100%, 50%, 0.75)';	
		$.ctxmg.fillRect( this.x - 20, this.y - 20, 40 * ( this.hp / this.maxHp ), 4 );
	}
	
	// Render on minimap
	if ($.ctxfg) {
		$.ctxfg.fillStyle = 'hsla(' + this.hue + ', 100%, 50%, 0.8)';
		if (this.type === 'WALL') {
			$.ctxfg.fillRect($.minimap.x, $.minimap.y + this.y * $.minimap.scale - 1, $.minimap.width, 2);
		} else {
			$.ctxfg.fillRect(
				$.minimap.x + this.x * $.minimap.scale - 2, 
				$.minimap.y + this.y * $.minimap.scale - 2, 
				4, 4
			);
		}
	}
};
