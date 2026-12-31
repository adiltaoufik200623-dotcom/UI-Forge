-- Only Apex was paid in mobile catalog v003. The column remains for compatibility.
UPDATE mobile_catalog SET premium=0 WHERE id='apex' AND premium=1;
