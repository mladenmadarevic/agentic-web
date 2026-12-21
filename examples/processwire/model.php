<?php return [
 'fields'=>['record_uid'=>'Text','studio_copy'=>'TextareaLanguage','search_summary'=>'TextLanguage','studio_photo'=>'Image'],
 'types'=>['home'=>['fields'=>['studio_copy','search_summary']],
 'studio_service'=>['parents'=>['home'],'fields'=>['record_uid','studio_copy','studio_photo','search_summary']]],
 'rows'=>array_map(fn($name,$copy)=>['id'=>'page-'.$name,'slug'=>$name,'type'=>'studio_service','values'=>['title'=>ucfirst($name),'studio_copy'=>$copy,'search_summary'=>$copy]],['services','contact','journal'],['We repair string instruments.','Visit the workshop by appointment.','A note on bow maintenance.'])
];
