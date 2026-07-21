// local storage helpers - source: http://stackoverflow.com/questions/2010892/storing-objects-in-html5-localstorage/3146971#3146971
Storage.prototype.setObject = function( key, value ) {
	this.setItem( key, JSON.stringify( value ) );
}

Storage.prototype.getObject = function( key ) {
	var value = this.getItem( key );
	return value && JSON.parse( value );
}

Storage.prototype.removeObject = function( key ) {
	this.removeItem( key );
}

$.setupStorage = function() {
	var defaultStorage = {
		'version': 1,
		'mute': 0,
		'autofire': 0,
		'score': 0,
		'level': 0,		
		'rounds': 0,
		'kills': 0,
		'bullets': 0,
		'powerups': 0,		
		'time': 0,
		'coins': 0,
		'xp': 0,
		'totalRuns': 0,
		'highScore': 0,
		'metaDamage': 0,
		'metaFireRate': 0,
		'metaMaxHealth': 0,
		'metaVoidMastery': false,
		'unlockedVoidMastery': false
	};
	$.storage = localStorage.getObject( 'radiusraid' ) || defaultStorage;
	
	if ( !$.storage.version || $.storage.version < 1 ) {
		$.storage.version = 1;
		$.storage.coins = $.storage.coins || 0;
		$.storage.xp = $.storage.xp || 0;
		$.storage.totalRuns = $.storage.totalRuns || 0;
		$.storage.highScore = $.storage.highScore || Math.max($.storage.score || 0, 0);
		if (isNaN($.storage.metaDamage) || $.storage.metaDamage === null) $.storage.metaDamage = 0;
		if (isNaN($.storage.metaFireRate) || $.storage.metaFireRate === null) $.storage.metaFireRate = 0;
		if (isNaN($.storage.metaMaxHealth) || $.storage.metaMaxHealth === null) $.storage.metaMaxHealth = 0;
		if ($.storage.metaVoidMastery === undefined) $.storage.metaVoidMastery = false;
		if ($.storage.unlockedVoidMastery === undefined) $.storage.unlockedVoidMastery = false;
		if (isNaN($.storage.coins) || $.storage.coins === null) $.storage.coins = 0;
		if (isNaN($.storage.totalCoins) || $.storage.totalCoins === null) $.storage.totalCoins = 0;
		if (isNaN($.storage.totalRuns) || $.storage.totalRuns === null) $.storage.totalRuns = 0;
		if (isNaN($.storage.highScore) || $.storage.highScore === null) $.storage.highScore = 0;
	}
};

$.updateStorage = function() {
	localStorage.setObject( 'radiusraid', $.storage );
};

$.clearStorage = function() {
	localStorage.removeObject( 'radiusraid' );
	$.setupStorage();
};
