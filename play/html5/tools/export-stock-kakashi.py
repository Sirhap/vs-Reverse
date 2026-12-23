#!/usr/bin/env python3
import argparse,runpy
from pathlib import Path
impl=runpy.run_path(str(Path(__file__).with_name('export-stock-base-rival.py')))['export']
def export(assets,jar,out,group):
    impl(assets,jar,out,group,'kakashi')
if __name__=='__main__':
    p=argparse.ArgumentParser()
    for name in ('assets','jar','out'):p.add_argument(name,type=Path)
    p.add_argument('group',choices=['motion','j1','encounter']);a=p.parse_args();export(a.assets,a.jar,a.out,a.group)
