/*==============================================================================
Coin (Run Economy)
==============================================================================*/
$.Coin = function( opt ) {
	for( var k in opt ) {
		this[k] = opt[k];
	}
	this.x = this.x || 0;
	this.y = this.y || 0;
	this.value = this.value || 1;
	this.radius = 5 + (this.value * 0.5); // Bigger coins for more value
	this.life = 600; // Expire after 600 ticks
	this.maxLife = this.life;
	this.direction = $.util.rand( 0, Math.PI * 2 );
	this.speed = $.util.rand( 0.2, 0.8 );
	this.magnetized = false;
};

$.Coin.prototype.update = function( i ) {
	this.life -= $.dt;
	
	// Drift outward slowly
	this.x += Math.cos( this.direction ) * this.speed * $.dt;
	this.y += Math.sin( this.direction ) * this.speed * $.dt;
	this.speed *= 0.98; // Friction

	// Magnet logic (if player is close)
	var magnetRadius = $.hero.magnetRadius || 150;
	var dist = $.util.distance( this.x, this.y, $.hero.x, $.hero.y );
	
	if ( dist < magnetRadius ) {
		this.magnetized = true;
	}

	if ( this.magnetized ) {
		var angle = Math.atan2( $.hero.y - this.y, $.hero.x - this.x );
		this.x += Math.cos( angle ) * 8 * $.dt;
		this.y += Math.sin( angle ) * 8 * $.dt;
	}

	// Collection
	if ( $.util.distance( this.x, this.y, $.hero.x, $.hero.y ) < $.hero.radius + this.radius ) {
		$.coinsCollected += this.value;
		$.runCoins += this.value;
		// Wait, 'click' might not exist, but let's assume 'shoot' or 'hit' or just a tiny score sound
		// $.audio.play('click');
		$.coins.splice( i, 1 );
		return;
	}

	// Expiration
	if ( this.life <= 0 ) {
		$.coins.splice( i, 1 );
	}
};

$.Coin.prototype.render = function( i ) {
	var opacity = 1;
	if ( this.life < 100 ) {
		opacity = this.life / 100; // Fade out
		if ( Math.floor($.tick) % 10 < 5 ) opacity = 0; // Blink
	}
	
	$.ctxmg.beginPath();
	$.ctxmg.arc( this.x, this.y, this.radius, 0, Math.PI * 2 );
	$.ctxmg.fillStyle = 'hsla(45, 100%, 50%, ' + opacity + ')'; // Gold
	$.ctxmg.fill();
	
	$.ctxmg.lineWidth = 1;
	$.ctxmg.strokeStyle = 'hsla(45, 100%, 80%, ' + opacity + ')';
	$.ctxmg.stroke();
};
