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
	// Storage setup is now handled asynchronously upon login.
	// Defaults will be populated by the server.
};

$.updateStorage = function() {
	if (!$.username) return; // Don't save if not logged in
	
	fetch('/api/save', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify($.storage)
	}).catch(err => console.error('Failed to save to cloud', err));
};


$.clearStorage = function() {
	localStorage.removeObject( 'radiusraid' );
	$.setupStorage();
};
