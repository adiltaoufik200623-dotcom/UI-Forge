<?php
declare(strict_types=1);
function publicRoutes():array {
    return ['/' => 'React components and 3D templates','/?view=library'=>'Library','/?view=components'=>'React components','/?view=templates'=>'3D templates','/?view=web'=>'Web templates','/about'=>'About','/contact'=>'Contact','/faq'=>'Frequently asked questions','/privacy'=>'Privacy policy','/terms'=>'Terms and conditions','/refunds'=>'Refund policy','/cookies'=>'Cookie preferences'];
}
function siteMap(string $path):never {
    $url=settings()['url'];
    if($path==='/robots.txt'){
        header('Content-Type: text/plain');
        echo "User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: $url/sitemap.xml\n";
    }else{
        header('Content-Type: application/xml');
        echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        foreach(publicRoutes() as $route=>$title)echo '<url><loc>'.htmlspecialchars($url.$route).'</loc></url>';
        echo '</urlset>';
    }
    exit;
}
function pageMeta(string $html,string $nonce):string {
    global $path;
    $route=$path==='/index.html'?'/':$path;
    if($_GET)$route.='?'.http_build_query($_GET);
    $title=publicRoutes()[$route]??null;
    if(!$title)return $html;
    $config=settings();
    $site=[];
    if(str_starts_with($config['dsn']??'','mysql:')){
        try{$site=siteSettings(database($config));}
        catch(Throwable){error_log('UI Forge: site settings temporarily unavailable');}
    }
    if(!empty($site['maintenance']))errorPage(503,'Maintenance in progress. Please try again later.');
    if(getenv('APP_ENV')==='production')header_remove('X-Robots-Tag');
    $canonical=htmlspecialchars($config['url'].$route,ENT_QUOTES);
    $label=htmlspecialchars($title.' · '.(($site['name']??'')?:'UI Forge'),ENT_QUOTES);
    $desc=htmlspecialchars(($site['description']??'')?:'Preview and download React components, web layouts and interactive 3D templates.',ENT_QUOTES);
    $html=preg_replace('~<title>[^<]*</title>|<meta\s+name="description"[^>]*>~','',$html,2);
    $meta="<title>$label</title><meta name=\"description\" content=\"$desc\"><link rel=\"canonical\" href=\"$canonical\"><meta property=\"og:title\" content=\"$label\"><meta property=\"og:type\" content=\"website\"><meta property=\"og:url\" content=\"$canonical\"><meta property=\"og:description\" content=\"$desc\"><meta name=\"twitter:card\" content=\"summary\">";
    $schema=['@context'=>'https://schema.org','@type'=>$route==='/'?'WebSite':'WebPage','url'=>$config['url'].$route,'name'=>html_entity_decode($label)];
    if(!empty($site['logo']) && str_starts_with($site['logo'],'https://')){
        $schema['image']=$site['logo'];
        $meta.='<meta property="og:image" content="'.htmlspecialchars($site['logo'],ENT_QUOTES).'">';
    }
    $meta.='<script type="application/ld+json" nonce="'.$nonce.'">'.json_encode($schema,JSON_HEX_TAG|JSON_HEX_AMP|JSON_THROW_ON_ERROR).'</script>';
    return substr_replace($html,$meta,strpos($html,'</head>'),0);
}
