<?php
// Set private values only in services.local.php, outside the web root.
return [
 'google'=>['id'=>'','secret'=>''],
 'github'=>['id'=>'','secret'=>''],
 'smtp'=>['host'=>'','port'=>587,'user'=>'','password'=>'','from'=>''],
 'paypal'=>['mode'=>'sandbox','client_id'=>'','secret'=>'','merchant_id'=>'','webhook_id'=>'','mad_per_eur'=>''],
];
