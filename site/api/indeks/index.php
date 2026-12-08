<?php
declare(strict_types=1);

function fieldValue(string $name): string {
    $value = $_GET[$name] ?? '';
    return is_string($value) ? $value : '';
}

function searchWords(string $query): array {
    $lower = preg_split('//u', 'абвгдђежзијклљмнњопрстћуфхцчџшđčćšž', -1, PREG_SPLIT_NO_EMPTY);
    $upper = preg_split('//u', 'АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШĐČĆŠŽ', -1, PREG_SPLIT_NO_EMPTY);
    $latin = explode(' ', 'a b v g d dj e z z i j k l lj m n nj o p r s t c u f h c c dz s dj c c s z');
    $map = array_combine($lower, $latin) + array_combine($upper, $latin);
    $query = strtr($query, $map);
    if (class_exists('Normalizer')) {
        $normalized = Normalizer::normalize($query, Normalizer::FORM_D);
        if (is_string($normalized)) $query = $normalized;
    }
    $query = preg_replace('/\p{M}+/u', '', $query) ?? '';
    return preg_split('/[^a-z0-9]+/', strtolower($query), -1, PREG_SPLIT_NO_EMPTY) ?: [];
}

$data = json_decode(file_get_contents(__DIR__ . '/spisak.json'), true, 512, JSON_THROW_ON_ERROR);
$words = searchWords(fieldValue('q'));
$order = fieldValue('red') === 'az' ? $data['alphabetic'] : $data['recent'];
$filters = [];
foreach (['institucija', 'vrsta', 'mesto', 'tema', 'godina'] as $key) {
    $value = fieldValue($key);
    if ($value !== '') $filters[$key] = $value;
}

header('Content-Type: text/csv; charset=UTF-8');
header('Content-Disposition: attachment; filename="javni-uvid-dokumenti.csv"');
header('X-Content-Type-Options: nosniff');
echo "\xEF\xBB\xBF", $data['header'];
foreach ($order as $id) {
    $record = $data['records'][$id];
    if (array_diff_assoc($filters, $record['filters'])) continue;
    foreach ($words as $word) {
        if (strpos($record['text'], $word) === false) continue 2;
    }
    echo $record['rows'];
}
