$driver = Join-Path $PSScriptRoot 'playground.py'
python $driver @args
exit $LASTEXITCODE
